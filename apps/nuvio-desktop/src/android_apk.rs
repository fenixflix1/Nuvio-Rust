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
const FLAG_ACTIVITY_NEW_TASK: i32 = 0x1000_0000;
const FILE_PROVIDER_SUFFIX: &str = ".nuvio.fileprovider";

pub fn install_apk(apk_path: &Path) -> Result<(), String> {
    use jni::objects::{JObject, JValue};
    use jni::JavaVM;

    let ctx = ndk_context::android_context();
    let vm = unsafe { JavaVM::from_raw(ctx.vm().cast()) }
        .map_err(|e| format!("JVM indisponível: {e}"))?;
    let mut env = vm
        .attach_current_thread()
        .map_err(|e| format!("Falha ao anexar a thread à JVM: {e}"))?;
    let context = unsafe { JObject::from_raw(ctx.context().cast()) };

    let package = env
        .call_method(&context, "getPackageName", "()Ljava/lang/String;", &[])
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
        .unwrap_or(0);
    if sdk_int >= 26 {
        let pm = env
            .call_method(
                &context,
                "getPackageManager",
                "()Landroid/content/pm/PackageManager;",
                &[],
            )
            .and_then(|v| v.l())
            .map_err(|e| format!("Falha ao consultar PackageManager: {e}"))?;
        let can_install = env
            .call_method(&pm, "canRequestPackageInstalls", "()Z", &[])
            .and_then(|v| v.z())
            .unwrap_or(true);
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
                &perm_intent,
                "addFlags",
                "(I)Landroid/content/Intent;",
                &[JValue::Int(FLAG_ACTIVITY_NEW_TASK)],
            )
            .map_err(|e| e.to_string())?;
            let _ = env.call_method(
                &context,
                "startActivity",
                "(Landroid/content/Intent;)V",
                &[JValue::Object(&perm_intent)],
            );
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
    let uri = env
        .call_static_method(
            "androidx/core/content/FileProvider",
            "getUriForFile",
            "(Landroid/content/Context;Ljava/lang/String;Ljava/io/File;)Landroid/net/Uri;",
            &[
                JValue::Object(&context),
                JValue::Object(&authority),
                JValue::Object(&file),
            ],
        )
        .and_then(|value| value.l())
        .map_err(|e| format!("Falha ao gerar o URI do APK: {e}"))?;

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
        &[JValue::Int(
            FLAG_GRANT_READ_URI_PERMISSION | FLAG_ACTIVITY_NEW_TASK,
        )],
    )
    .map_err(|e| e.to_string())?;

    // O contexto guardado pelo runtime é o Application (não a Activity), por isso
    // o FLAG_ACTIVITY_NEW_TASK acima é obrigatório aqui.
    env.call_method(
        &context,
        "startActivity",
        "(Landroid/content/Intent;)V",
        &[JValue::Object(&intent)],
    )
    .map_err(|e| format!("Falha ao abrir o instalador do Android: {e}"))?;

    Ok(())
}
