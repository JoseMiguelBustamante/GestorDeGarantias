# GestorGarantias — Hardware Warranty Manager on Solana

Un programa de contrato inteligente construido con el framework **Anchor** sobre la blockchain de **Solana** para registrar, consultar, transferir y eliminar garantías de equipos de hardware de forma descentralizada e inmutable.

---

## Descripción

GestorGarantias permite a los propietarios de equipos registrar sus garantías directamente en la blockchain de Solana. Cada garantía queda vinculada a una cuenta PDA (Program Derived Address) única, identificada por el propietario y el número serial del equipo. Esto garantiza que los datos no puedan ser alterados por terceros y que la propiedad sea transferible de manera transparente (por ejemplo, en ventas de segunda mano).

---

## Características

- **CREATE** — Registra un nuevo equipo con su marca, modelo, número serial y fecha de expiración de garantía.
- **READ** — Consulta los datos almacenados en la cuenta PDA directamente desde la blockchain.
- **UPDATE (Transfer)** — Transfiere la titularidad de la garantía a un nuevo propietario.
- **DELETE** — Elimina el registro cuando el equipo es desechado, recuperando el rent (lamports) al propietario.

---

## Tecnologías

| Tecnología | Versión recomendada |
|---|---|
| [Solana CLI](https://docs.solana.com/cli/install-solana-cli-tools) | >= 1.18 |
| [Anchor Framework](https://www.anchor-lang.com/) | >= 0.30 |
| Rust | >= 1.75 |
| Node.js | >= 18 |
| TypeScript | >= 5 |

---

## Estructura del Proyecto

```
GestorGarantias/
├── src/
│   └── lib.rs              # Código del contrato inteligente (Rust + Anchor)
├── client/
│   └── client.ts           # Cliente TypeScript para interactuar con el programa
├── tests/
│   └── anchor.test.ts      # Suite de tests de integración end-to-end
└── README.md
```

---

## Instalación

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd GestorGarantias
```

### 2. Instalar dependencias de Node.js

```bash
npm install
```

### 3. Sincronizar el Program ID

```bash
anchor keys sync
```

> Esto generará y actualizará el `declare_id!` en `src/lib.rs` y el `Anchor.toml` con la clave pública de tu programa.

---

## Compilación y Despliegue

### Compilar el programa

```bash
anchor build
```

### Ejecutar los tests (Devnet o localnet)

```bash
anchor test
```

### Desplegar en Devnet

```bash
anchor deploy --provider.cluster devnet
```

---

## Instrucciones del Contrato

### `create_warranty`

Registra un nuevo equipo y su garantía. Crea una cuenta PDA derivada de `["warranty", owner, serial_number]`.

| Parámetro | Tipo | Descripción |
|---|---|---|
| `brand` | `String` | Marca del equipo (ej. `"Gigabyte"`) |
| `model` | `String` | Modelo del equipo (ej. `"G5 KF5"`) |
| `serial_number` | `String` | Número serial único del equipo |
| `expiration_timestamp` | `i64` | Fecha de expiración como Unix timestamp |

### `read_warranty`

Lee e imprime en los logs de la transacción todos los datos de la garantía almacenados en la PDA.

### `transfer_warranty`

Transfiere la propiedad de la garantía a una nueva `Pubkey`. Solo el propietario actual puede ejecutar esta instrucción.

| Parámetro | Tipo | Descripción |
|---|---|---|
| `new_owner` | `Pubkey` | Dirección pública del nuevo propietario |

### `delete_warranty`

Cierra la cuenta PDA y devuelve el rent al propietario actual.

---

## Uso del Cliente

El archivo [client/client.ts](client/client.ts) contiene funciones modulares para cada operación. Para ejecutar una operación, descomenta la llamada correspondiente dentro de la función `main()`:

```typescript
async function main() {
  // await createGarantia();   // Registrar un equipo
  // await readGarantia();     // Leer la garantía
  // await updateGarantia();   // Transferir la garantía
  // await deleteGarantia();   // Eliminar el registro
}
```

---

## Modelo de Datos

La cuenta `WarrantyAccount` almacena:

```rust
pub struct WarrantyAccount {
    pub owner: Pubkey,              // Propietario actual (32 bytes)
    pub brand: String,              // Marca del equipo (hasta 50 chars)
    pub model: String,              // Modelo del equipo (hasta 50 chars)
    pub serial_number: String,      // Número serial (hasta 50 chars)
    pub expiration_timestamp: i64,  // Fecha de expiración (Unix timestamp)
}
```

**Espacio reservado:** `8 (discriminador) + 32 + 54 + 54 + 54 + 8 = 210 bytes`

---

## Manejo de Errores

| Código | Mensaje |
|---|---|
| `WarrantyError::Unauthorized` | No estás autorizado para modificar esta garantía. Solo el propietario puede hacerlo. |

---

## Program ID

```
GSCEFYUCqFFRykZ7Ej4o4ULGNB8G9f7QEW5GcwQmFoiy
```

---

## Licencia

MIT
