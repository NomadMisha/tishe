package app.tishe.meditation;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.view.*;
import android.graphics.Insets;
import java.io.IOException;

public class MainActivity extends Activity {
    private WebView page;
    private static final String ROOT="https://appassets.androidplatform.net/";
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        page=new WebView(this);
        android.widget.FrameLayout root=new android.widget.FrameLayout(this);
        root.setBackgroundColor(0xff0b0b0c);
        root.addView(page);
        page.setBackgroundColor(0xff0b0b0c);
        if(android.os.Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,w)->{
                Insets i=w.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(i.left,i.top,i.right,i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        WebSettings settings=page.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        page.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
            public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
                String u=r.getUrl().toString();
                if(!u.startsWith(ROOT))return null;
                String f=u.substring(ROOT.length());
                if(!f.matches("[A-Za-z0-9_-]+[.](html|js|css|png|svg|ttf)"))return null;
                String type=f.endsWith(".js")?"application/javascript":f.endsWith(".css")?"text/css":
                    f.endsWith(".png")?"image/png":f.endsWith(".svg")?"image/svg+xml":f.endsWith(".ttf")?"font/ttf":"text/html";
                try{return new WebResourceResponse(type,null,getAssets().open(f));}
                catch(IOException e){return null;}
            }
        });
        setContentView(root);
        page.loadUrl(ROOT+"index.html");
    }
    @Override public void onBackPressed(){
        page.evaluateJavascript("document.querySelector('.modal-layer, [data-action=back], [data-action=stop]') ? (document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})),true) : false",
            result->{if(!"true".equals(result))moveTaskToBack(true);});
    }
}
