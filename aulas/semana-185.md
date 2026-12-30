"Os preços do dia 3 vieram errados." Com arquivos soltos, a correção é um suspense: abrir, trocar, gravar por cima e torcer para ninguém estar lendo. O **Iceberg** resolve isso, e o Athena já fala com ele.

Você viu o Iceberg por dentro na semana 174. Aqui ele vira uma tabela da AWS.

## O caderno ao lado dos arquivos

- 🎬 [Apache Iceberg: o segredo dos lakehouses](https://www.youtube.com/watch?v=UeLk1MI6FAg)
- 🎬 [O que é o Iceberg e por que todos falam dele](https://www.youtube.com/watch?v=TsmhRZElPvM)
- 📄 [Athena: Query Apache Iceberg tables](https://docs.aws.amazon.com/athena/latest/ug/querying-iceberg.html) (documentação oficial, em inglês)

A tabela da semana 184 é "tudo o que estiver nesta pasta". A tabela Iceberg é "os arquivos que o caderno lista". Cada mudança escreve uma página nova no caderno, chamada **foto** (*snapshot*), e só então a troca vale.

```sql
CREATE TABLE precos (produto string, preco decimal(8, 2), atualizado_em date)
LOCATION 's3://SEU-BUCKET/iceberg/precos/'
TBLPROPERTIES ('table_type' = 'ICEBERG', 'format' = 'parquet');

INSERT INTO precos VALUES
  ('banana', 6.00, DATE '2026-03-01'),
  ('couve', 4.00, DATE '2026-03-01'),
  ('queijo', 32.00, DATE '2026-03-01');
```

Aqui não há `EXTERNAL`. O Athena cuida da tabela, e `DROP TABLE` apaga **também os arquivos**. É o contrário da semana passada.

**Experimente:** alguém copia um Parquet para dentro da pasta da tabela, direto no S3. Ele aparece na consulta?

??? tip "Resposta"
    Não. Ele não está no caderno, então não existe para a tabela. É uma proteção: um arquivo deixado ali pela metade não estraga nenhum relatório. Para acrescentar dados, use `INSERT` ou `MERGE`.

## Corrigir e acrescentar de uma vez

- 🎬 [Iceberg na AWS com S3 e Athena](https://www.youtube.com/watch?v=iGvj1gjbwl0)
- 📄 [Athena: Update Iceberg table data](https://docs.aws.amazon.com/athena/latest/ug/querying-iceberg-updating-iceberg-table-data.html) (documentação oficial, em inglês)

O `MERGE` recebe uma lista de novidades e decide, linha por linha: já existe, corrige; não existe, acrescenta.

```sql
MERGE INTO precos p
USING (VALUES
  ('banana', 6.50, DATE '2026-03-02'),
  ('pastel', 9.00, DATE '2026-03-02')
) AS n (produto, preco, atualizado_em)
ON p.produto = n.produto
WHEN MATCHED THEN UPDATE SET preco = n.preco, atualizado_em = n.atualizado_em
WHEN NOT MATCHED THEN INSERT (produto, preco, atualizado_em)
  VALUES (n.produto, n.preco, n.atualizado_em);
```

```text
banana | 6.50
couve  | 4.00
pastel | 9.00
queijo | 32.00
```

Rode de novo: o resultado é o mesmo. Essa qualidade se chama **idempotência**, e é ela que permite tentar outra vez sem medo.

**Experimente:** a lista de novidades traz `banana` duas vezes, com preços diferentes. O que acontece?

??? tip "Resposta"
    O comando **falha**, porque uma linha não pode receber duas correções. É melhor que escolher uma ao acaso. Quem prepara a lista precisa decidir antes, por exemplo ficando com a mais recente. Você fará isso na semana 187.

## Voltar no tempo

- 🎬 [Mudanças, fotos e viagem no tempo](https://www.youtube.com/watch?v=kEd2HowSW-U)
- 📄 [Athena: Time travel and version travel queries](https://docs.aws.amazon.com/athena/latest/ug/querying-iceberg-time-travel-and-version-travel-queries.html) (documentação oficial, em inglês)

O pior comando do mundo é o `DELETE` com o filtro errado:

```sql
DELETE FROM precos WHERE produto <> 'banana';  -- era para ser =
```

Sobrou uma linha. Mas as fotos antigas continuam lá. Primeiro, ache a última foto boa:

```sql
SELECT committed_at, snapshot_id, operation
FROM "precos$snapshots"
ORDER BY committed_at;
```

Depois, confira o passado e traga de volta o que falta:

```sql
SELECT count(*) FROM precos FOR VERSION AS OF 8588762697058742172;

INSERT INTO precos
SELECT * FROM precos FOR VERSION AS OF 8588762697058742172
WHERE produto <> 'banana';
```

O número comprido é o `snapshot_id` da **sua** tabela. Também dá para usar a hora: `FOR TIMESTAMP AS OF (current_timestamp - interval '1' hour)`. Sem fuso, a hora é lida como UTC, três horas à frente de São Paulo.

**Experimente:** por que o `INSERT` repete o filtro do `DELETE` errado?

??? tip "Resposta"
    Porque `banana` não foi apagada. Sem o filtro, ela entraria **de novo** e ficaria em dobro. Traga só o que falta. Uma saída mais segura é um `MERGE` com a foto antiga, que não duplica mesmo se você errar.

## Faxina

- 🎬 [O problema dos arquivos pequenos e a compactação](https://www.youtube.com/watch?v=Xl92re55rYE)
- 🎬 [S3 Tables: Iceberg com a manutenção por conta da AWS](https://www.youtube.com/watch?v=OIRdStmrfX4)
- 📄 [Athena: Otimizar tabelas do Iceberg](https://docs.aws.amazon.com/pt_br/athena/latest/ug/querying-iceberg-data-optimization.html) (documentação oficial)

Cada `INSERT` cria pelo menos um arquivo, e cada `DELETE` deixa anotações do que ignorar. Vinte cargas pequenas depois, a consulta abre dezenas de arquivos para ler quase nada.

```sql
SELECT count(*) AS arquivos, sum(file_size_in_bytes) AS bytes FROM "precos$files";

OPTIMIZE precos REWRITE DATA USING BIN_PACK;

ALTER TABLE precos SET TBLPROPERTIES ('vacuum_max_snapshot_age_seconds' = '604800');
VACUUM precos;
```

- **`OPTIMIZE`** junta os pequenos em grandes. O conteúdo não muda.
- **`VACUUM`** joga fora fotos velhas e os arquivos que só elas usavam. É o que baixa a conta do S3.

O **S3 Tables** é um tipo de bucket em que a AWS faz essa faxina sozinha e cobra por ela. Vale conhecer. Comece pela faxina manual, para saber o que está pagando para não fazer.

Você também pode particionar sem criar coluna nova: `PARTITIONED BY (month(dia))`. Quem consulta filtra por `dia`, e o Iceberg descobre o mês sozinho.

**Experimente:** depois do `VACUUM` com 7 dias, você descobre um erro de 10 dias atrás. E agora?

??? tip "Resposta"
    A foto não existe mais. Ainda dá para refazer a tabela a partir dos arquivos **brutos**, se você os guardou. Por isso o prazo do `VACUUM` deve ser maior que o tempo que a equipe leva para perceber um erro, e o bruto nunca é apagado junto.

## 🧪 Laboratório: `feira-na-aws` v0.3

Tempo estimado: 6 horas.

1. Crie `precos` e aplique o `MERGE` duas vezes.
2. Faça o `DELETE` errado, de propósito, e recupere.
3. Com um laço em Python, faça 20 inserções de uma linha. Conte os arquivos.
4. Compacte e conte de novo.
5. Crie a tabela que vai alimentar o painel, usada na semana 188:

    ```sql title="sql/02-painel.sql"
    CREATE TABLE IF NOT EXISTS vendas_por_dia (
      dia date, feira string, vendas bigint, total decimal(14, 2)
    )
    LOCATION 's3://SEU-BUCKET/iceberg/vendas_por_dia/'
    TBLPROPERTIES ('table_type' = 'ICEBERG', 'format' = 'parquet')
    ```

6. Escreva `docs/manutencao.md`: de quanto em quanto tempo compactar, quantos dias guardar, e por quê.

??? success "Uma solução possível"
    ```python
    import boto3

    from ferramentas.consulta import rodar

    athena = boto3.client("athena")
    for i in range(20):
        rodar(athena, f"INSERT INTO precos VALUES ('teste{i}', 1.00, DATE '2026-03-03')")
    print(rodar(athena, 'SELECT count(*) FROM "precos$files"')[0])
    ```

    O `INSERT`, o `MERGE`, o `DELETE`, a consulta ao passado e a recuperação foram executados no **Trino**, o motor de código aberto em que o Athena se baseia. A criação da tabela, o `OPTIMIZE` e o `VACUUM` têm escrita própria do Athena e seguem a documentação, mas não foram executados aqui.

**Pronto quando:** a correção repetida não duplica, e as linhas apagadas voltaram.
