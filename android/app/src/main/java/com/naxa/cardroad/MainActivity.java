package com.naxa.cardroad;

import android.os.Bundle;
import android.view.View;
import androidx.activity.EdgeToEdge;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        // Held sideways, keep the game clear of the camera hole
        View content = findViewById(android.R.id.content);
        content.setBackgroundColor(0xFF07080F);
        // The layout is drawn to the pixel: large system text would break it
        getBridge().getWebView().getSettings().setTextZoom(100);
        ((View) getBridge().getWebView().getParent()).setBackgroundColor(0xFF07080F);
        ViewCompat.setOnApplyWindowInsetsListener(content, (view, insets) -> {
            Insets hole = insets.getInsets(WindowInsetsCompat.Type.displayCutout());
            view.setPadding(hole.left, 0, hole.right, 0);
            return new WindowInsetsCompat.Builder(insets)
                .setInsets(WindowInsetsCompat.Type.displayCutout(), Insets.of(0, hole.top, 0, hole.bottom))
                .build();
        });
    }

    /** The system bars come back after a dialog or another app; hide them again */
    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (!hasFocus) return;
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.systemBars());
    }
}
