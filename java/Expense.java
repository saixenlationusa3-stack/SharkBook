package cn.sharkbook.local;
// Adapted from SukiNya591/baifan-jizhang (MIT), see assets/LICENSE.txt.
import org.json.*;

// 0/1 日常支出、收入；2/3/4/5 理财买入、卖出、分红、估值。金额为分，份额为万分之一份。
public class Expense {

    /** 支出 */
    public static final int TYPE_EXPENSE = 0;
    /** 收入 */
    public static final int TYPE_INCOME = 1;

    public long id;
    public String date;
    // 收支分类或产品名称
    public String category;
    public long amount;
    public String note;
    public long createdAt;
    public int type = TYPE_EXPENSE;

    public Expense() {
    }


    public long qty, fee;
    public String account, kind;

    public Expense(JSONObject o) throws JSONException {
        date=o.getString("date");
        id=o.optLong("id",0);
        type=o.getInt("type");
        category=o.getString("category");
        amount=o.getLong("amount");
        note=o.getString("note");
        account=o.getString("account");
        kind=o.getString("kind");
        qty=o.getLong("qty");
        fee=o.getLong("fee");
        createdAt=o.optLong("createdAt",System.currentTimeMillis());
        if(type<0 || type>5 || amount<0 || fee<0 || qty<0) throw new IllegalArgumentException();
    }
    public JSONObject json() throws JSONException {
        return new JSONObject().put("date",date).put("id",id).put("type",type)
                .put("category",category).put("amount",amount).put("note",note)
                .put("account",account).put("kind",kind).put("qty",qty).put("fee",fee)
                .put("createdAt",createdAt);
    }
}
