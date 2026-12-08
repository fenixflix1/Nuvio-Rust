#![cfg_attr(not(target_os = "android"), allow(dead_code))]

//! Abre o instalador de pacotes do Android para o APK já baixado.
//!
//! No Android não existe comando de linha (tipo `xdg-open`) para instalar um APK:
//! é preciso entregar um `content://` de um `FileProvider` declarado no manifest
//! (`<applicationId>.nuvio.fileprovider`) para um `Intent` ACTION_VIEW com o MIME
//! de pacote. Se o provider não existir, o sistema recusa e sobra só o `file://`
//! que o Android 7+ bloqueia (`FileUriExposedException`).
//!
//! Compila em qualquer plataforma (só é chamado no Android) para que o `cargo
//! check` do desktop continue pegando erros de API.

use std::path::Path;

const FLAG_GRANT_READ_URI_PERMISSION: i32 = 0x0000_0001;
const FILE_PROVIDER_SUFFIX: &str = ".nuvio.fileprovider";

#[cfg(target_os = "android")]
pub async fn install_apk(app: &tauri::AppHandle, apk_path: &Path) -> Result<(), String> {
    use tauri::Manager;

    let window = app
        .get_webview_window("main")
        .ok_or("Janela principal indisponível")?;
    let path = apk_path.to_owned();
    let (tx, rx) = tokio::sync::oneshot::channel();
    window
        .with_webview(move |wv| {
            wv.jni_handle().exec(move |env, activity, _| {
                let result = launch_installer(env, activity, &path);
                if env.exception_check().unwrap_or(false) {
                    let _ = env.exception_clear();
                }
                let _ = tx.send(result);
            });
        })
        .map_err(|e| e.to_string())?;
    rx.await
        .map_err(|_| "A janela do aplicativo foi fechada".to_string())?
}

fn launch_installer(
    env: &mut jni::JNIEnv<'_>,
    context: &jni::objects::JObject<'_>,
    apk_path: &Path,
) -> Result<(), String> {
    use jni::objects::JValue;

    let package = env
        .call_method(context, "getPackageName", "()Ljava/lang/String;", &[])
        .and_then(|value| value.l())
        .map_err(|e| format!("Falha ao ler o pacote do app: {e}"))?;
    let package: String = env
        .get_string(&package.into())
        .map_err(|e| format!("Falha ao ler o pacote do app: {e}"))?
        .into();

    // Android 8+ (API 26) exige autorização explícita para "Instalar apps desconhecidos".
    // Sem ela, abrimos direto a tela de permissão deste pacote e mantemos o APK em cache.
    let sdk_int = env
        .get_static_field("android/os/Build$VERSION", "SDK_INT", "I")
        .and_then(|v| v.i())
        .map_err(|e| format!("Falha ao identificar versão do Android: {e}"))?;
    if sdk_int >= 26 {
        let pm = env
            .call_method(
                context,
                "getPackageManager",
                "()Landroid/content/pm/PackageManager;",
                &[],
            )
            .and_then(|v| v.l())
            .map_err(|e| format!("Falha ao consultar PackageManager: {e}"))?;
        let can_install = env
            .call_method(&pm, "canRequestPackageInstalls", "()Z", &[])
            .and_then(|v| v.z())
            .map_err(|e| format!("Falha ao consultar permissão de instalação: {e}"))?;
        if !can_install {
            let perm_intent = env
                .new_object("android/content/Intent", "()V", &[])
                .map_err(|e| e.to_string())?;
            let perm_action = env
                .new_string("android.settings.MANAGE_UNKNOWN_APP_SOURCES")
                .map_err(|e| e.to_string())?;
            let pkg_uri_str = env
                .new_string(format!("package:{package}"))
                .map_err(|e| e.to_string())?;
            let pkg_uri = env
                .call_static_method(
                    "android/net/Uri",
                    "parse",
                    "(Ljava/lang/String;)Landroid/net/Uri;",
                    &[JValue::Object(&pkg_uri_str)],
                )
                .and_then(|v| v.l())
                .map_err(|e| e.to_string())?;
            env.call_method(
                &perm_intent,
                "setAction",
                "(Ljava/lang/String;)Landroid/content/Intent;",
                &[JValue::Object(&perm_action)],
            )
            .map_err(|e| e.to_string())?;
            env.call_method(
                &perm_intent,
                "setData",
                "(Landroid/net/Uri;)Landroid/content/Intent;",
                &[JValue::Object(&pkg_uri)],
            )
            .map_err(|e| e.to_string())?;
            env.call_method(
                context,
                "startActivity",
                "(Landroid/content/Intent;)V",
                &[JValue::Object(&perm_intent)],
            )
            .map_err(|e| format!("Falha ao abrir a permissão de instalação: {e}"))?;
            return Err(
                "Ative 'Permitir desta fonte' para o Nuvio nas configurações abertas e toque em instalar novamente."
                    .to_string(),
            );
        }
    }

    let path_js = env
        .new_string(apk_path.to_string_lossy().as_ref())
        .map_err(|e| e.to_string())?;
    let file = env
        .new_object(
            "java/io/File",
            "(Ljava/lang/String;)V",
            &[JValue::Object(&path_js)],
        )
        .map_err(|e| format!("Falha ao preparar o APK baixado: {e}"))?;

    let authority = env
        .new_string(format!("{package}{FILE_PROVIDER_SUFFIX}"))
        .map_err(|e| e.to_string())?;
    let loader = env
        .call_method(context, "getClassLoader", "()Ljava/lang/ClassLoader;", &[])
        .and_then(|v| v.l())
        .map_err(|e| format!("Falha ao acessar as classes do aplicativo: {e}"))?;
    let uri = call_file_provider_uri(
        env,
        &loader,
        "tv.nuvio.desktop.rust.UpdateFileProvider",
        "getApkUri",
        context,
        &authority,
        &file,
    )
    .or_else(|_| {
        call_file_provider_uri(
            env,
            &loader,
            "androidx.core.content.FileProvider",
            "getUriForFile",
            context,
            &authority,
            &file,
        )
    })?;

    let intent = env
        .new_object("android/content/Intent", "()V", &[])
        .map_err(|e| e.to_string())?;
    let action = env
        .new_string("android.intent.action.VIEW")
        .map_err(|e| e.to_string())?;
    let mime = env
        .new_string("application/vnd.android.package-archive")
        .map_err(|e| e.to_string())?;

    env.call_method(
        &intent,
        "setAction",
        "(Ljava/lang/String;)Landroid/content/Intent;",
        &[JValue::Object(&action)],
    )
    .map_err(|e| e.to_string())?;
    env.call_method(
        &intent,
        "setDataAndType",
        "(Landroid/net/Uri;Ljava/lang/String;)Landroid/content/Intent;",
        &[JValue::Object(&uri), JValue::Object(&mime)],
    )
    .map_err(|e| e.to_string())?;
    env.call_method(
        &intent,
        "addFlags",
        "(I)Landroid/content/Intent;",
        &[JValue::Int(FLAG_GRANT_READ_URI_PERMISSION)],
    )
    .map_err(|e| e.to_string())?;

    env.call_method(
        context,
        "startActivity",
        "(Landroid/content/Intent;)V",
        &[JValue::Object(&intent)],
    )
    .map_err(|e| format!("Falha ao abrir o instalador do Android: {e}"))?;

    Ok(())
}

fn call_file_provider_uri<'local>(
    env: &mut jni::JNIEnv<'local>,
    loader: &jni::objects::JObject<'_>,
    class_name: &str,
    method_name: &str,
    context: &jni::objects::JObject<'_>,
    authority: &jni::objects::JString<'_>,
    file: &jni::objects::JObject<'_>,
) -> Result<jni::objects::JObject<'local>, String> {
    use jni::objects::JValue;

    let name = env.new_string(class_name).map_err(|e| e.to_string())?;
    let provider = env
        .call_method(
            loader,
            "loadClass",
            "(Ljava/lang/String;)Ljava/lang/Class;",
            &[JValue::Object(&name)],
        )
        .and_then(|v| v.l())
        .map_err(|e| {
            let detail = take_jni_exception_detail(env);
            format!(
                "Falha ao localizar {class_name}: {}",
                detail.unwrap_or_else(|| e.to_string())
            )
        })?;
    env.call_static_method(
        jni::objects::JClass::from(provider),
        method_name,
        "(Landroid/content/Context;Ljava/lang/String;Ljava/io/File;)Landroid/net/Uri;",
        &[
            JValue::Object(context),
            JValue::Object(authority),
            JValue::Object(file),
        ],
    )
    .and_then(|value| value.l())
    .map_err(|e| {
        let detail = take_jni_exception_detail(env);
        format!(
            "Falha ao gerar o URI do APK: {}",
            detail.unwrap_or_else(|| e.to_string())
        )
    })
}

fn take_jni_exception_detail(env: &mut jni::JNIEnv<'_>) -> Option<String> {
    let exception = env.exception_occurred().ok()?;
    if exception.is_null() {
        return None;
    }
    env.exception_clear().ok()?;
    let message = env
        .call_method(exception, "toString", "()Ljava/lang/String;", &[])
        .ok()?
        .l()
        .ok()?;
    let message = jni::objects::JString::from(message);
    env.get_string(&message).ok().map(Into::into)
}
