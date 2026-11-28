#!/usr/bin/env python3
"""Offline schema smoke test for BHT Chat D1 migrations (SQLite-compatible)."""
import pathlib
import sqlite3
import uuid

root = pathlib.Path(__file__).resolve().parents[1]
conn = sqlite3.connect(':memory:')
conn.execute('PRAGMA foreign_keys = ON')
for migration in sorted((root / 'migrations').glob('*.sql')):
    conn.executescript(migration.read_text(encoding='utf-8'))

u1, u2 = str(uuid.uuid4()), str(uuid.uuid4())
conn.execute("INSERT INTO users(id,username,display_name,email,password_hash) VALUES(?,?,?,?,?)", (u1,'alice','Alice','alice@example.test','hash'))
conn.execute("INSERT INTO users(id,username,display_name,email,password_hash) VALUES(?,?,?,?,?)", (u2,'bob','Bob','bob@example.test','hash'))
conn.execute("INSERT INTO friend_requests(from_id,to_id) VALUES(?,?)", (u1,u2))
request_id = conn.execute('SELECT id FROM friend_requests').fetchone()[0]
conn.execute("UPDATE friend_requests SET status='accepted' WHERE id=?", (request_id,))
a, b = sorted((u1, u2))
conn.execute('INSERT INTO friendships(user_a,user_b) VALUES(?,?)', (a,b))
conversation = str(uuid.uuid4())
conn.execute("INSERT INTO conversations(id,type,owner_id) VALUES(?,'dm',?)", (conversation,u1))
conn.executemany('INSERT INTO conversation_members(conversation_id,user_id) VALUES(?,?)', [(conversation,u1),(conversation,u2)])
message = str(uuid.uuid4())
conn.execute('INSERT INTO messages(id,conversation_id,sender_id,content) VALUES(?,?,?,?)', (message,conversation,u1,'测试消息'))
attachment = str(uuid.uuid4())
conn.execute('INSERT INTO attachments(id,conversation_id,owner_id,object_key,file_name,content_type,size_bytes) VALUES(?,?,?,?,?,?,?)', (attachment,conversation,u1,f'{u1}/{attachment}','test.txt','text/plain',4))
assert conn.execute('SELECT COUNT(*) FROM conversation_members WHERE conversation_id=?', (conversation,)).fetchone()[0] == 2
assert conn.execute('SELECT COUNT(*) FROM messages WHERE conversation_id=?', (conversation,)).fetchone()[0] == 1
assert conn.execute('SELECT COUNT(*) FROM attachments WHERE conversation_id=?', (conversation,)).fetchone()[0] == 1
assert conn.execute('SELECT is_admin,is_banned,is_deleted FROM users WHERE id=?', (u1,)).fetchone() == (0,0,0)
conn.execute('UPDATE users SET is_admin=1 WHERE id=?', (u1,))
conn.execute('INSERT INTO admin_audit(id,admin_id,action,target_type,target_id,details) VALUES(?,?,?,?,?,?)', (str(uuid.uuid4()),u1,'view_messages','conversation',conversation,'{}'))
assert conn.execute('SELECT COUNT(*) FROM admin_audit WHERE admin_id=?', (u1,)).fetchone()[0] == 1
try:
    conn.execute("INSERT INTO users(id,username,display_name,email,password_hash) VALUES(?,?,?,?,?)", (str(uuid.uuid4()),'other','Other','ALICE@example.test','hash'))
except sqlite3.IntegrityError:
    pass
else:
    raise AssertionError('case-insensitive unique email constraint did not fire')
print('PASS: migrations, users, friend request, friendship, DM membership, message, attachment, admin flags, audit log, unique email')
