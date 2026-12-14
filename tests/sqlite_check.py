"""Run the app's schema, read queries and rollback scenario on desktop SQLite."""
from pathlib import Path
import re, sqlite3
s = (Path(__file__).resolve().parents[1]/'java'/'Db.java').read_text('utf8')
def sql(text):
    return ''.join(re.findall(r'"([^"]*)"', text.replace('T_EXPENSE','"expense"')))
db = sqlite3.connect(':memory:')
for stmt in re.findall(r'db\.execSQL\((.*?)\);',s,re.S):
    if 'CREATE' in stmt: db.execute(sql(stmt))
fields = re.findall(r'v.put\("(\w+)"',s[s.index('public long insert'):s.index('long id = getWritable')])
assert len(fields)==11
insert = 'INSERT INTO expense('+','.join(fields)+') VALUES('+','.join('?'*len(fields))+')'
item = ('2026-01-01','产品A',100000,'定投',1234567890123,2,120000,100,'基金','银行卡',1)
with db:
    db.execute(insert,item)
    db.execute('INSERT OR REPLACE INTO budget(id,amount) VALUES(1,?)',(100000,))
read = sql(re.search(r'rawQuery\((.*?), null\)',s,re.S).group(1))
assert db.execute(read).fetchall()==[(1,*item[:8],'银行卡','基金')]
try:
    with db:
        db.execute('DELETE FROM expense')
        db.execute(insert,item)
        db.execute(insert,item)
except sqlite3.IntegrityError:
    pass
else:
    raise AssertionError('Duplicate row accepted')
assert db.execute(read).fetchall()==[(1,*item[:8],'银行卡','基金')]
assert db.execute('SELECT amount FROM budget WHERE id=1').fetchone()==(100000,)
assert db.execute('PRAGMA integrity_check').fetchone()==('ok',)
print('PASS: schema, field mapping, order, budget, unique IDs, rollback, integrity')

