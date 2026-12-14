package cn.sharkbook.local;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.webkit.*;
import android.widget.Toast;
import org.json.JSONObject;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;

public final class MainActivity extends Activity {
    private WebView web;
    private Db db;
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private static final int SAVE=71, OPEN=72, NOTIFY=73;
    private boolean ready, resumed, testPending;
    private int requestId;
    private static java.lang.ref.WeakReference<MainActivity> current=new java.lang.ref.WeakReference<>(null);
    static boolean offerDue(int id){
        MainActivity a=current.get();
        if(a==null||!a.resumed||!a.ready||!a.hasWindowFocus())return false;
        a.web.post(()->{
            if(a.resumed&&!a.isDestroyed())a.web.evaluateJavascript("presentDue("+id+")",null);
        });
        return true;
    }
    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        db=Db.get(this);
        if(saved==null && Reminder.OPEN.equals(getIntent().getAction()))requestId=getIntent().getIntExtra("id",224);
        Reminder.schedule(this);
        web=new WebView(this);
        WebSettings s=web.getSettings();
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setBlockNetworkLoads(true);
        s.setJavaScriptEnabled(true);
        if(android.os.Build.VERSION.SDK_INT>=29) s.setForceDark(WebSettings.FORCE_DARK_OFF);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient(){
            @Override public void onPageFinished(WebView v,String url){
                ready=true;
                showDraft();
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
        });
        web.addJavascriptInterface(new Ledger(),"Ledger");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }
    @Override protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);
        if(Reminder.OPEN.equals(intent.getAction())){requestId=intent.getIntExtra("id",224);showDraft();}
    }
    private void showDraft(){
        if(!ready||!resumed)return;
        int id=requestId;
        requestId=0;
        web.evaluateJavascript(id==0?"presentDue(0)":id>=1000?"presentDue("+id+")":"openFromReminder()",null);
    }
    private void refreshReminder(String message){
        if(ready&&!isDestroyed())web.evaluateJavascript("reminderChanged("+JSONObject.quote(message)+")",null);
    }
    private void access(boolean test){
        if(Build.VERSION.SDK_INT>=33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)
                !=android.content.pm.PackageManager.PERMISSION_GRANTED){
            Reminder.prefs(this).edit().putBoolean("asked",true).apply();
            testPending=test;
            requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},NOTIFY);
        }else if(test)refreshReminder(Reminder.test(this)?"测试通知已发送":"请在系统设置中允许记账通知");
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){
        super.onRequestPermissionsResult(code,permissions,results);
        if(code!=NOTIFY)return;
        boolean test=testPending;testPending=false;
        if(results.length>0 && results[0]==android.content.pm.PackageManager.PERMISSION_GRANTED){
            if(test)access(true);
            else refreshReminder("已允许通知");
        }else refreshReminder("通知未开启，请在系统设置中允许通知");
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("typeof goBack==='function' && goBack()",v->{
            if(!"true".equals(v)) moveTaskToBack(true);
        });
    }
    @Override public void onResume(){
        super.onResume();
        resumed=true;
        current=new java.lang.ref.WeakReference<>(this);
        if(ready){
            Reminder.schedule(this);
            web.evaluateJavascript("refreshDate();reminderChanged('')",null);
            showDraft();
        }
    }
    @Override public void onPause(){
        resumed=false;
        if(current.get()==this)current.clear();
        super.onPause();
    }
    @Override public void onDestroy(){
        io.shutdown();
        web.removeJavascriptInterface("Ledger");
        web.destroy();
        super.onDestroy();
    }
    private void info(String msg){
        runOnUiThread(()->Toast.makeText(this,msg,Toast.LENGTH_LONG).show());
    }
    public final class Ledger {
        @JavascriptInterface public String reminder(){return Reminder.status(MainActivity.this);}
        @JavascriptInterface public String plan(String text){
            try{
                JSONObject op=new JSONObject(text);
                if("test".equals(op.getString("action")))runOnUiThread(()->access(true));
                else if(Reminder.edit(MainActivity.this,op))runOnUiThread(()->access(false));
                return "";
            }catch(Exception e){return "提醒操作失败，请检查设置后重试";}
        }
        @JavascriptInterface public void reminderSettings(boolean exact){
            runOnUiThread(()->{
                Intent i;
                if(exact && android.os.Build.VERSION.SDK_INT>=31)
                    i=new Intent(android.provider.Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,Uri.parse("package:"+getPackageName()));
                else i=new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                    .putExtra(android.provider.Settings.EXTRA_APP_PACKAGE,getPackageName());
                try{startActivity(i);}catch(Exception e){info("请在手机设置中打开小鲨记账的对应权限");}
            });
        }
        @JavascriptInterface public String read(){
            try{return db.snapshot().toString();}catch(Exception e){return "";}
        }
        @JavascriptInterface public boolean change(String data){
            try{db.apply(new JSONObject(data));return true;}catch(Exception e){return false;}
        }
        @JavascriptInterface public void choose(boolean save){
            runOnUiThread(()->{
                Intent i=new Intent(save?Intent.ACTION_CREATE_DOCUMENT:Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(save?"application/json":"*/*");
                if(save)i.putExtra(Intent.EXTRA_TITLE,"小鲨记账-"+new java.text.SimpleDateFormat("yyyyMMdd-HHmmss",java.util.Locale.US).format(new java.util.Date())+".json");
                try{startActivityForResult(i,save?SAVE:OPEN);}catch(Exception e){info("无法打开文件选择器");}
            });
        }
    }
    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        if(result!=RESULT_OK || data==null || data.getData()==null)return;
        Uri uri=data.getData();
        if(!"content".equals(uri.getScheme())){info("请使用系统文件选择器");return;}
        io.execute(()->{
            try{
                if(code==SAVE){
                    byte[] bytes=db.snapshot().toString().getBytes(StandardCharsets.UTF_8);
                    try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){out.write(bytes);}
                    info("备份已保存");
                } else if(code==OPEN){
                    ByteArrayOutputStream b=new ByteArrayOutputStream();
                    try(InputStream in=getContentResolver().openInputStream(uri)){
                        byte[] buf=new byte[8192]; int n;
                        while((n=in.read(buf))!=-1){
                            if(b.size()+n>32*1024*1024)throw new IOException();
                            b.write(buf,0,n);
                        }
                    }
                    String json=JSONObject.quote(b.toString("UTF-8")).replace("\u2028","\\u2028").replace("\u2029","\\u2029");
                    runOnUiThread(()->{if(!isDestroyed())web.evaluateJavascript("previewBackup("+json+")",null);});
                }
            }catch(Exception e){info("文件读取或写入失败，请检查文件及可用空间");}
        });
    }
}
