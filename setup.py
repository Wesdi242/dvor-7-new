# Настройки Android: горизонтальный экран, полный экран, иконка
import pathlib, re, shutil, struct, zlib
main = pathlib.Path('android/app/src/main')
m = main / 'AndroidManifest.xml'
m.write_text(m.read_text().replace('<activity', '<activity android:screenOrientation="sensorLandscape"', 1))
(main / 'java/com/dvor7/game/MainActivity.java').write_text('''package com.dvor7.game;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
  @Override public void onWindowFocusChanged(boolean f) {
    super.onWindowFocusChanged(f);
    WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
    c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
    c.hide(WindowInsetsCompat.Type.systemBars());
  }
}
''')
def png(n):
    rows = b''
    for y in range(n):
        rows += b'\0'
        for x in range(n):
            u, v = x / n, y / n
            robot = .25 < u < .75 and .3 < v < .72
            eye = .42 < v < .52 and (.34 < u < .45 or .55 < u < .66)
            rows += bytes((255, 42, 31) if eye else (255, 176, 0) if robot else (29, 43, 54))
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(rows)) + chunk(b'IEND', b'')
shutil.rmtree(main / 'res/mipmap-anydpi-v26', ignore_errors=True)
for f in (main / 'res').glob('mipmap-*/ic_launcher*.png'):
    f.write_bytes(png(192))
