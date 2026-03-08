console.log("🚀 Iniciando el Cliente Modular...\n");

const program = pg.program;
const owner = pg.wallet;

// 1. ESTADO GLOBAL (Limpio)

const brand = "Gigabyte";
const model = "G5 KF5";
const serialNumber = "SN-PRUEBA-SECRETA-01"; // Serial nuevo para empezar de cero
const expirationTimestamp = new anchor.BN(
  Math.floor(Date.now() / 1000) + 31536000
);

const [warrantyPda] = anchor.web3.PublicKey.findProgramAddressSync(
  [
    Buffer.from("warranty"),
    owner.publicKey.toBuffer(),
    Buffer.from(serialNumber),
  ],
  program.programId
);

// 2. LA SOLUCIÓN INFALIBLE PARA EL COMPRADOR
// Usamos un texto de exactamente 32 caracteres como semilla.
const seedText = "comprador_secreto_para_testing_1"; // 32 caracteres exactos
const comprador = anchor.web3.Keypair.fromSeed(Buffer.from(seedText));

async function createGarantia() {
  console.log(`[CREATE] Registrando PDA: ${warrantyPda.toBase58()}`);
  const tx = await program.methods
    .createWarranty(brand, model, serialNumber, expirationTimestamp)
    .accounts({
      owner: owner.publicKey,
      warrantyAccount: warrantyPda,
      systemProgram: anchor.web3.SystemProgram.programId,
    })
    .rpc();
  console.log(
    `✅ Creado. Tx: https://explorer.solana.com/tx/${tx}?cluster=devnet`
  );
}

async function readGarantia() {
  console.log(`[READ] Leyendo PDA: ${warrantyPda.toBase58()}`);
  await program.methods
    .readWarranty()
    .accounts({ warrantyAccount: warrantyPda })
    .rpc();

  const account = await program.account.warrantyAccount.fetch(warrantyPda);
  console.log(
    `💻 Equipo: ${account.brand} ${account.model} (${account.serialNumber})`
  );
  console.log(`👤 Dueño:  ${account.owner.toBase58()}`);
}

async function updateGarantia() {
  console.log(
    `[UPDATE] Transfiriendo al comprador: ${comprador.publicKey.toBase58()}`
  );
  const tx = await program.methods
    .transferWarranty(comprador.publicKey)
    .accounts({
      owner: owner.publicKey,
      warrantyAccount: warrantyPda,
    })
    .rpc();
  console.log(
    `✅ Transferido. Tx: https://explorer.solana.com/tx/${tx}?cluster=devnet`
  );
}

async function deleteGarantia() {
  console.log(`[DELETE] Eliminando PDA: ${warrantyPda.toBase58()}`);

  // 1. Fondeamos al comprador para que pague el fee de borrar
  const provider = program.provider as anchor.AnchorProvider;
  const transferTx = new anchor.web3.Transaction().add(
    anchor.web3.SystemProgram.transfer({
      fromPubkey: owner.publicKey,
      toPubkey: comprador.publicKey,
      lamports: 50000000, // 0.05 SOL
    })
  );
  await provider.sendAndConfirm(transferTx);

  // 2. Ejecutamos el borrado firmando como el comprador
  const tx = await program.methods
    .deleteWarranty()
    .accounts({
      owner: comprador.publicKey,
      warrantyAccount: warrantyPda,
    })
    .signers([comprador])
    .rpc();
  console.log(
    `✅ Eliminado y Rent devuelto. Tx: https://explorer.solana.com/tx/${tx}?cluster=devnet`
  );
}


async function main() {
  try {
    // await createGarantia();

    //  await readGarantia();

   kk await updateGarantia();

    // await deleteGarantia();
  } catch (error) {
    console.error("\n❌ Error:", error);
  }
}

main();
