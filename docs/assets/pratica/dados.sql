-- Tabelas inventadas das semanas 19 a 24, as mesmas das aulas.
CREATE TABLE clientes (id INTEGER, nome TEXT, cidade TEXT);
INSERT INTO clientes VALUES
    (1, 'Ana', 'Recife'), (2, 'Bruno', 'Natal'),
    (3, 'Carla', NULL),   (4, 'Davi', 'Recife');

CREATE TABLE pedidos (
    id INTEGER, cliente_id INTEGER, dia DATE, valor DECIMAL(10, 2), cupom TEXT
);
INSERT INTO pedidos VALUES
    (101, 1, '2026-01-05', 120.00, 'VERAO'),
    (102, 1, '2026-01-20',  80.00, NULL),
    (103, 2, '2026-02-03', 200.00, NULL),
    (104, 3, '2026-02-10',  50.00, 'VERAO'),
    (105, 9, '2026-02-15',  90.00, NULL),
    (106, 2, '2026-03-01',  NULL,  'FRETE');

CREATE TABLE vendas AS
SELECT
    i AS id,
    DATE '2026-01-01' + CAST(i * 7 % 365 AS INTEGER) AS dia,
    ['Recife', 'Natal', 'Belém', 'Manaus'][1 + i * 13 % 4] AS cidade,
    ['livro', 'caneca', 'camiseta'][1 + i * 5 % 3] AS produto,
    1 + i % 5 AS quantidade,
    CASE WHEN i % 50 = 0 THEN NULL ELSE 10 + i % 90 END AS preco
FROM range(10000) AS t(i);

CREATE TABLE pagamentos (pedido_id INTEGER, pago DECIMAL(10, 2));
INSERT INTO pagamentos VALUES (101, 60), (101, 60), (102, 80);

CREATE TABLE cadastro (id INTEGER, email TEXT, atualizado TIMESTAMP);
INSERT INTO cadastro VALUES
    (1, 'ana@antigo.example', '2026-01-01 10:00'),
    (1, 'ana@novo.example',   '2026-02-01 10:00'),
    (2, 'bruno@loja.example', '2026-01-15 10:00');

CREATE TABLE vendas_ruins (id INTEGER, cliente_id INTEGER, email TEXT, valor DECIMAL(10, 2), dia DATE);
INSERT INTO vendas_ruins VALUES
    (1, 1, 'ana@loja.example',   100, '2026-01-01'),
    (2, 2, 'bruno.loja.example', 110, '2026-01-02'),
    (3, 9, 'caio@loja.example',   90, '2026-01-03'),
    (3, 1, 'ana@loja.example',   105, '2026-01-04'),
    (4, 2, NULL,                  95, '2026-01-05'),
    (5, 1, 'ana@loja.example',  9000, '2026-01-06');
