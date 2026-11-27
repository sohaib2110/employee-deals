DELETE FROM users; DELETE FROM companies; DELETE FROM merchants; DELETE FROM images; DELETE FROM offers; DELETE FROM favorites; DELETE FROM orders; DELETE FROM reviews; DELETE FROM notifications; DELETE FROM broadcasts; DELETE FROM complaints; DELETE FROM ledger; DELETE FROM attempts;
UPDATE settings SET value='5' WHERE key='default_commission';
DELETE FROM sqlite_sequence;
