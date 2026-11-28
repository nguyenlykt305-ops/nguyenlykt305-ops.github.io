-- Chạy bằng user SYSTEM, kết nối vào FREEPDB1 (localhost:1521/FREEPDB1).
-- Tạo schema BEHOC; đã có thì chỉ đặt lại mật khẩu, nên chạy lại bao nhiêu lần cũng được.
-- Đổi mật khẩu "DoiMatKhau_123" dưới đây trước khi chạy (chay_tu_dong.sh tự thay bằng biến BEHOC_PWD).
SET SERVEROUTPUT ON
WHENEVER SQLERROR EXIT FAILURE
DECLARE
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM dba_users WHERE username = 'BEHOC';
  IF n = 0 THEN
    EXECUTE IMMEDIATE 'CREATE USER BEHOC IDENTIFIED BY "DoiMatKhau_123" DEFAULT TABLESPACE USERS QUOTA UNLIMITED ON USERS';
    DBMS_OUTPUT.PUT_LINE('Đã tạo user BEHOC.');
  ELSE
    EXECUTE IMMEDIATE 'ALTER USER BEHOC IDENTIFIED BY "DoiMatKhau_123" ACCOUNT UNLOCK';
    DBMS_OUTPUT.PUT_LINE('User BEHOC đã có: đặt lại mật khẩu.');
  END IF;
END;
/
GRANT CREATE SESSION, CREATE TABLE, CREATE VIEW, CREATE SEQUENCE, CREATE PROCEDURE TO BEHOC;
