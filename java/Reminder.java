package cn.sharkbook.local;

import android.app.*;
import android.content.*;
import android.os.Build;
import org.json.*;
import java.time.*;
import java.util.*;

public final class Reminder extends BroadcastReceiver {
    static final String OPEN="cn.sharkbook.local.ADD_BILL";
    private static final String FIRE="cn.sharkbook.local.DAILY";
    private static final String DAILY="daily_book", FIXED="monthly_cost";
    private static final int FIRST=224, SECOND=225, TEST=226, BASE=1000;
    static SharedPreferences prefs(Context c){
        return c.getSharedPreferences("reminder", Context.MODE_PRIVATE);
    }
    static boolean exact(Context c){
        return Build.VERSION.SDK_INT<31 || c.getSystemService(AlarmManager.class).canScheduleExactAlarms();
    }
    static boolean allowed(Context c,boolean fixed){
        NotificationManager manager=c.getSystemService(NotificationManager.class);
        NotificationChannel channel=manager.getNotificationChannel(fixed?FIXED:DAILY);
        return manager.areNotificationsEnabled() && (channel==null || channel.getImportance()!=0);
    }
    static JSONObject daily(int id,boolean enabled,int minutes) throws JSONException{
        if(minutes<0 || minutes>=1440)throw new JSONException("时间无效");
        return new JSONObject().put("id",id).put("enabled",enabled).put("minutes",minutes);
    }
    private static List<JSONObject> rules(SharedPreferences p) throws JSONException{
        List<JSONObject> list=new ArrayList<>();
        // Version 1.1 used a single daily reminder. Retain its keys and PendingIntent.
        list.add(daily(FIRST,p.getBoolean("enabled",false),p.getInt("minutes",1260)));
        list.add(daily(SECOND,p.getBoolean("enabled2",false),p.getInt("minutes2",720)));
        JSONArray fixed=new JSONArray(p.getString("fixed","[]"));
        for(int i=0;i<fixed.length();i++)list.add(fixed.getJSONObject(i));
        return list;
    }
    static synchronized String status(Context c){
        SharedPreferences p=prefs(c);
        try{
            JSONArray daily=new JSONArray(),fixed=new JSONArray();
            for(JSONObject r:rules(p)){
                int id=r.getInt("id");
                if(id<BASE)daily.put(r);
                else fixed.put(r.put("due",p.getString("due"+id,"")));
            }
            return new JSONObject().put("daily",daily).put("fixed",fixed)
                .put("allowed",allowed(c,false)).put("fixedAllowed",allowed(c,true))
                .put("exact",exact(c)).put("asked",p.getBoolean("asked",false)).toString();
        }catch(JSONException e){throw new IllegalStateException(e);}
    }
    private static PendingIntent alarm(Context c,int id){
        Intent i=new Intent(c,Reminder.class).setAction(FIRE).putExtra("id",id);
        return PendingIntent.getBroadcast(c,id,i,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
    }
    private static void cancel(Context c,int id){
        c.getSystemService(AlarmManager.class).cancel(alarm(c,id));
        c.getSystemService(NotificationManager.class).cancel(id);
        prefs(c).edit().remove("at"+id).remove("due"+id).apply();
    }
    // Returns true if an enabled reminder needs notification access.
    static synchronized boolean edit(Context c,JSONObject op) throws JSONException{
        SharedPreferences p=prefs(c);
        SharedPreferences.Editor e=p.edit();
        String action=op.getString("action");
        List<JSONObject> all=rules(p);
        if("daily".equals(action)){
            JSONArray a=op.getJSONArray("daily");
            JSONObject first=a.getJSONObject(0), second=a.getJSONObject(1);
            int m=first.getInt("minutes"),n=second.getInt("minutes");
            boolean one=first.getBoolean("enabled"),two=second.getBoolean("enabled");
            daily(FIRST,one,m);daily(SECOND,two,n);
            if(one&&two&&m==n)throw new JSONException("两次提醒时间相同");
            e.putBoolean("enabled",one).putInt("minutes",m)
                .putBoolean("enabled2",two).putInt("minutes2",n).apply();
            for(int i=0;i<2;i++){
                int id=FIRST+i;
                if(!a.getJSONObject(i).getBoolean("enabled"))cancel(c,id);
                else if(all.get(i).getInt("minutes")!=a.getJSONObject(i).getInt("minutes"))
                    p.edit().remove("last"+id).remove("at"+id).apply();
            }
            schedule(c);
            return one||two;
        }
        int id=op.getInt("id");
        JSONObject old=null;
        for(JSONObject r:all)if(id>=BASE&&r.getInt("id")==id)old=r;
        if(old==null && !(id==0&&"save".equals(action)))throw new JSONException("提醒已删除");
        if("done".equals(action)){
            if(!op.getString("date").equals(p.getString("due"+id,"")))throw new JSONException("提醒已处理");
            e.remove("due"+id).apply();
            c.getSystemService(NotificationManager.class).cancel(id);
            return false;
        }
        if(id==0){id=p.getInt("sequence",BASE);e.putInt("sequence",id+1);}
        JSONObject replacement=null;
        if("save".equals(action)){
            int d=op.getInt("day");
            String name=op.getString("name").trim(),cat=op.getString("category").trim();
            long amount=op.getLong("amount");
            if(d<1||d>31||name.isEmpty()||name.length()>40||cat.isEmpty()||cat.length()>50||amount<0||amount>99999999999999L)
                throw new JSONException("请检查固定支出信息");
            replacement=daily(id,op.getBoolean("enabled"),op.getInt("minutes"))
                .put("day",d).put("category",cat).put("name",name).put("amount",amount);
        }else if("toggle".equals(action)){
            replacement=old.put("enabled",op.getBoolean("enabled"));
        }else if(!"delete".equals(action))throw new JSONException("操作无效");
        JSONArray store=new JSONArray();
        for(JSONObject r:all){
            if(r.getInt("id")<BASE)continue;
            if(r!=old)store.put(r);
            else if(replacement!=null)store.put(replacement);
        }
        if(old==null)store.put(replacement);
        e.putString("fixed",store.toString()).apply();
        boolean on=replacement!=null && replacement.getBoolean("enabled");
        if(!on)cancel(c,id);
        else p.edit().remove("at"+id).apply();
        if(replacement==null)p.edit().remove("last"+id).apply();
        schedule(c);
        return on;
    }
    static synchronized void schedule(Context c){
        try{
            SharedPreferences p=prefs(c);
            for(JSONObject r:rules(p)){
                if(!r.getBoolean("enabled"))continue;
                int id=r.getInt("id");
                long at=p.getLong("at"+id,0);
                if(at>0 && at<=System.currentTimeMillis())deliver(c,r,at);
                arm(c,r);
            }
        }catch(JSONException e){throw new IllegalStateException(e);}
    }
    private static void arm(Context c,JSONObject r) throws JSONException{
        int id=r.getInt("id"),mins=r.getInt("minutes");
        ZonedDateTime now=ZonedDateTime.now();
        ZonedDateTime next=id>=BASE?DailyTime.monthly(now,r.getInt("day"),mins):DailyTime.next(now,mins);
        long target=next.toInstant().toEpochMilli();
        prefs(c).edit().putLong("at"+id,target).apply();
        PendingIntent pi=alarm(c,id);
        AlarmManager am=c.getSystemService(AlarmManager.class);
        if(exact(c)){
            try{am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,target,pi);return;}
            catch(SecurityException ignored){}
        }
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,target,pi);
    }
    private static void deliver(Context c,JSONObject r,long at) throws JSONException{
        SharedPreferences p=prefs(c);
        int id=r.getInt("id");
        boolean fixed=id>=BASE;
        LocalDate d=Instant.ofEpochMilli(at).atZone(ZoneId.systemDefault()).toLocalDate();
        if(!fixed && !LocalDate.now().equals(d))return;
        String period=fixed?YearMonth.from(d).toString():d.toString();
        if(period.equals(p.getString("last"+id,"")))return;
        SharedPreferences.Editor e=p.edit().putString("last"+id,period);
        if(fixed)e.putString("due"+id,d.toString());
        e.apply();
        if(fixed && MainActivity.offerDue(id))return;
        post(c,id,r.optString("name",""));
    }
    static boolean test(Context c){return post(c,TEST,"");}
    private static boolean post(Context c,int id,String name){
        boolean fixed=id>=BASE;
        String channel=fixed?FIXED:DAILY;
        NotificationManager manager=c.getSystemService(NotificationManager.class);
        manager.createNotificationChannel(new NotificationChannel(channel,fixed?"每月固定支出":"每日记账提醒",
            fixed?NotificationManager.IMPORTANCE_HIGH:NotificationManager.IMPORTANCE_DEFAULT));
        if(!allowed(c,fixed))return false;
        Intent open=new Intent(c,MainActivity.class).setAction(OPEN).putExtra("id",id)
            .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent tap=PendingIntent.getActivity(c,id,open,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n=new Notification.Builder(c,channel)
            .setSmallIcon(android.R.drawable.ic_popup_reminder)
            .setColor(0xffdb9c05)
            .setContentTitle(fixed?name+" · 每月固定支出":id==TEST?"小鲨记账 · 测试提醒":"今天记账了吗？")
            .setContentText(fixed?"点此填写金额，确认后记入支出。":"点此记一笔，记录今天的收支。")
            .setContentIntent(tap).setAutoCancel(true).setVisibility(Notification.VISIBILITY_PRIVATE)
            .setCategory(Notification.CATEGORY_REMINDER).build();
        try{manager.notify(id,n);return true;}catch(SecurityException e){return false;}
    }
    @Override public void onReceive(Context c,Intent i){
        // A single pass handles coincident alarms and ignores disabled or stale IDs.
        schedule(c);
    }
}
