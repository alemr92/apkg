def find_user(conn, user_id):
    return conn.createStatement().executeQuery("SELECT * FROM users WHERE id = " + user_id + " LIMIT 1")
