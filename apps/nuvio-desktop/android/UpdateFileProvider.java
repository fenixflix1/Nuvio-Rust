package tv.nuvio.desktop.rust;

import android.content.Context;
import android.net.Uri;
import androidx.annotation.Keep;
import androidx.core.content.FileProvider;
import java.io.File;

@Keep
public final class UpdateFileProvider extends FileProvider {
    @Keep
    public static Uri getApkUri(Context context, String authority, File file) {
        return FileProvider.getUriForFile(context, authority, file);
    }
}
