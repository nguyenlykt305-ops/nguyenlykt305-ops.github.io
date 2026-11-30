-- Xoá toàn bộ bảng, view của Business English (chạy bằng user BIZEN) để dựng lại từ đầu. Chưa có bảng nào thì không làm gì.
SET DEFINE OFF
SET SERVEROUTPUT ON
DECLARE
  n NUMBER := 0;
BEGIN
  FOR v IN (SELECT view_name FROM user_views WHERE view_name LIKE 'BE\_%' ESCAPE '\') LOOP
    EXECUTE IMMEDIATE 'DROP VIEW ' || v.view_name;
  END LOOP;
  FOR t IN (SELECT table_name FROM user_tables WHERE table_name LIKE 'BE\_%' ESCAPE '\') LOOP
    EXECUTE IMMEDIATE 'DROP TABLE ' || t.table_name || ' CASCADE CONSTRAINTS PURGE';
    n := n + 1;
  END LOOP;
  DBMS_OUTPUT.PUT_LINE('Đã xoá ' || n || ' bảng BE_.');
END;
/
