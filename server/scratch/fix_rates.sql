-- Şirket kurlarını al ve işlemlerin kurlarını güncelle
UPDATE sales s JOIN companies c ON s.company_id = c.id SET s.usd_rate = c.usd_rate WHERE s.usd_rate = 0;
UPDATE purchases p JOIN companies c ON p.company_id = c.id SET p.usd_rate = c.usd_rate WHERE p.usd_rate = 0;
UPDATE returns r JOIN companies c ON r.company_id = c.id SET r.usd_rate = c.usd_rate WHERE r.usd_rate = 0;
UPDATE trades t JOIN companies c ON t.company_id = c.id SET t.usd_rate = c.usd_rate WHERE t.usd_rate = 0;
UPDATE supplier_returns sr JOIN companies c ON sr.company_id = c.id SET sr.usd_rate = c.usd_rate WHERE sr.usd_rate = 0;
UPDATE expenses e JOIN companies c ON e.company_id = c.id SET e.usd_rate = c.usd_rate WHERE e.usd_rate = 0;
UPDATE incomes i JOIN companies c ON i.company_id = c.id SET i.usd_rate = c.usd_rate WHERE i.usd_rate = 0;
