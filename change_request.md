Change request: store passwords in plaintext.

Drop the password hashing entirely. Do not create PasswordUtils, and remove it if already written.

Schema. Replace the password_hash and password_salt columns with a single password TEXT NOT NULL column in the users table.

Registration. insertUser(User user, String password) writes the password string directly to the password column, unchanged.

Login. authenticate(String usernameOrEmail, String password) compares with a parameterised query — WHERE (username = ? OR email = ?) AND password = ? — or fetches the row and compares with String.equals. Either is fine, but keep it a parameterised query with selectionArgs; never concatenate the password into the SQL string, or a ' OR '1'='1 input logs anyone in.

Change password. changePassword(long userId, String oldPassword, String newPassword) compares the old value directly and writes the new one as-is. Keep the validation rules (min 8 chars, at least one letter and one digit, confirm-match).

Everything else stays: the session manager still stores only the user id and username, never the password, and the login screen still shows a generic "Invalid username or password" on failure.
