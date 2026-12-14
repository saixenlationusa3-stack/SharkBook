package cn.sharkbook.local;
// Adapted from SukiNya591/baifan-jizhang (MIT), see assets/LICENSE.txt.

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;


import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * 本地账目存储。
 * 全部数据保存在应用私有目录的 SQLite 数据库中,不联网。
 */
public class Db extends SQLiteOpenHelper {

    private static final String NAME = "shark.db";
    private static final int VERSION = 1;

    public static final String T_EXPENSE = "expense";

    private static Db instance;

    public static synchronized Db get(Context context) {
        if (instance == null) {
            instance = new Db(context.getApplicationContext());
        }
        return instance;
    }

    private Db(Context context) {
        super(context, NAME, null, VERSION);
    }

    @Override
    public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE " + T_EXPENSE + " ("
                + "id INTEGER PRIMARY KEY AUTOINCREMENT,"
                + "date TEXT NOT NULL,"
                + "category TEXT NOT NULL,"
                + "amount INTEGER NOT NULL,"
                + "note TEXT NOT NULL DEFAULT '',"
                + "created_at INTEGER NOT NULL,"
                + "type INTEGER NOT NULL DEFAULT 0,"
                + "qty INTEGER NOT NULL,fee INTEGER NOT NULL,account TEXT NOT NULL,kind TEXT NOT NULL)");
        db.execSQL("CREATE TABLE budget(id INTEGER PRIMARY KEY,amount INTEGER NOT NULL)");
        db.execSQL("CREATE INDEX idx_expense_date ON " + T_EXPENSE + "(date)");
    }

    @Override public void onUpgrade(SQLiteDatabase db,int oldVersion,int newVersion) {
        throw new IllegalStateException("Unsupported version");
    }

    public long insert(Expense e) {
        ContentValues v = new ContentValues();
        v.put("date", e.date);
        v.put("category", e.category == null ? "" : e.category);
        v.put("amount", e.amount);
        v.put("note", e.note == null ? "" : e.note);
        v.put("created_at", e.createdAt > 0 ? e.createdAt : System.currentTimeMillis());
        v.put("type", e.type);
        v.put("qty", e.qty);
        v.put("fee", e.fee);
        v.put("kind", e.kind);
        v.put("account", e.account);
        if(e.id>0) v.put("id",e.id);
        long id = getWritableDatabase().insertOrThrow(T_EXPENSE, null, v);
        e.id = id;
        return id;
    }

    public void update(Expense e) {
        ContentValues v = new ContentValues();
        v.put("date", e.date);
        v.put("category", e.category == null ? "" : e.category);
        v.put("amount", e.amount);
        v.put("note", e.note == null ? "" : e.note);
        v.put("type", e.type);
        v.put("qty", e.qty);
        v.put("fee", e.fee);
        v.put("kind", e.kind);
        v.put("account", e.account);
        getWritableDatabase().update(T_EXPENSE, v, "id=?",
                new String[]{String.valueOf(e.id)});
    }

    public void delete(long id) {
        getWritableDatabase().delete(T_EXPENSE, "id=?", new String[]{String.valueOf(id)});
    }

    public void deleteAll() {
        SQLiteDatabase db = getWritableDatabase();
        db.delete(T_EXPENSE, null, null);
    }


    public List<Expense> listAll() {
        List<Expense> out = new ArrayList<>();
        try (Cursor c = getReadableDatabase().rawQuery(
                "SELECT id,date,category,amount,note,created_at,type,qty,fee,account,kind FROM " + T_EXPENSE
                        + " ORDER BY date ASC, id ASC", null)) {
            while (c.moveToNext()) out.add(read(c));
        }
        return out;
    }

    private Expense read(Cursor c) {
        Expense e = new Expense();
        e.id = c.getLong(0);
        e.date = c.getString(1);
        e.category = c.getString(2);
        e.amount = c.getLong(3);
        e.note = c.getString(4);
        e.createdAt = c.getLong(5);
        e.type = c.getInt(6);
        e.qty=c.getLong(7);
        e.fee=c.getLong(8);
        e.account=c.getString(9);
        e.kind=c.getString(10);
        return e;
    }


    public JSONObject snapshot() throws JSONException {
        JSONArray a=new JSONArray();
        for(Expense e:listAll()) a.put(e.json());
        return new JSONObject().put("shark",1).put("rows",a).put("budget",budget());
    }
    private long budget(){
        try(Cursor c=getReadableDatabase().rawQuery("SELECT amount FROM budget WHERE id=1",null)){
            return c.moveToFirst()?c.getLong(0):0;
        }
    }
    private void budget(long n){
        if(n<0) throw new IllegalArgumentException();
        getWritableDatabase().execSQL("INSERT OR REPLACE INTO budget(id,amount) VALUES(1,?)",new Object[]{n});
    }
    public void apply(JSONObject o) throws JSONException {
        SQLiteDatabase db=getWritableDatabase();
        db.beginTransaction();
        try {
            switch(o.getString("op")){
                case "add": insert(new Expense(o.getJSONObject("row")));break;
                case "edit": update(new Expense(o.getJSONObject("row")));break;
                case "delete": delete(o.getLong("id"));break;
                case "budget": budget(o.getLong("budget"));break;
                case "restore":
                    if(o.getInt("shark")!=1) throw new IllegalArgumentException();
                    JSONArray arr=o.getJSONArray("rows");
                    deleteAll();
                    for(int i=0;i<arr.length();i++) insert(new Expense(arr.getJSONObject(i)));
                    budget(o.getLong("budget"));break;
                default: throw new IllegalArgumentException();
            }
            db.setTransactionSuccessful();
        } finally {db.endTransaction();}
    }
}
