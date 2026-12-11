<?php
declare(strict_types=1);

final class Resource
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly string $table,
        public readonly string $idColumn,
    ) {}

    public function all(): array
    {
        return $this->pdo->query("SELECT * FROM $this->table ORDER BY $this->idColumn")->fetchAll(PDO::FETCH_ASSOC);
    }

    public function find(int $id): array
    {
        $query = $this->pdo->prepare("SELECT * FROM $this->table WHERE $this->idColumn = ?");
        $query->execute([$id]);
        return $query->fetch(PDO::FETCH_ASSOC) ?: throw new ApiError(404, 'Registro no encontrado.');
    }

    public function save(array $values, ?int $id): array
    {
        // The table, ID column and value keys come only from the resource definitions.
        $columns = array_keys($values);
        $parameters = array_values($values);
        $this->pdo->beginTransaction();
        try {
            if ($id === null) {
                $names = implode(', ', $columns);
                $placeholders = implode(', ', array_fill(0, count($columns), '?'));
                $query = $this->pdo->prepare("INSERT INTO $this->table ($names) VALUES ($placeholders)");
                $query->execute($parameters);
                $id = (int) $this->pdo->lastInsertId();
            } else {
                $assignments = implode(', ', array_map(static fn ($column) => "$column = ?", $columns));
                $query = $this->pdo->prepare("UPDATE $this->table SET $assignments WHERE $this->idColumn = ?");
                $query->execute([...$parameters, $id]);
            }
            $record = $this->find($id);
            $this->pdo->commit();
            return $record;
        } catch (Throwable $error) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $error;
        }
    }

    public function delete(int $id): void
    {
        $query = $this->pdo->prepare("DELETE FROM $this->table WHERE $this->idColumn = ?");
        $query->execute([$id]);
        if ($query->rowCount() === 0) {
            throw new ApiError(404, 'Registro no encontrado.');
        }
    }
}
