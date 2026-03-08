import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";

describe("gestor_garantias", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = pg.program;
  const owner = provider.wallet;

  const serialNumber = "SN-" + Math.floor(Math.random() * 1000000).toString();
  const brand = "Gigabyte";
  const model = "G5 KF5";
  const expirationTimestamp = new anchor.BN(
    Math.floor(Date.now() / 1000) + 31536000
  );

  let warrantyPda: anchor.web3.PublicKey;
  let comprador: anchor.web3.Keypair;

  before(async () => {
    [warrantyPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("warranty"),
        owner.publicKey.toBuffer(),
        Buffer.from(serialNumber),
      ],
      program.programId
    );
    comprador = anchor.web3.Keypair.generate();
  });

  it("1. CREATE - Registra el hardware", async () => {
    await program.methods
      .createWarranty(brand, model, serialNumber, expirationTimestamp)
      .accounts({
        owner: owner.publicKey,
        warrantyAccount: warrantyPda,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    console.log("   [+] PDA creada exitosamente.");
  });

  it("2. READ - Lee la cuenta usando la función on-chain", async () => {
    // Invocamos la nueva función del contrato inteligente
    const tx = await program.methods
      .readWarranty()
      .accounts({
        warrantyAccount: warrantyPda,
      })
      .rpc();

    // También hacemos el fetch clásico para validarlo en el cliente
    const account = await program.account.warrantyAccount.fetch(warrantyPda);
    console.log(`   [🔍] Función on-chain ejecutada. Firma: ${tx}`);
    console.log(
      "   [🔍] Datos leídos (Off-chain fetch):",
      account.brand,
      account.model,
      serialNumber
    );
  });

  it("3. UPDATE - Transfiere la garantía por venta de segunda mano", async () => {
    await program.methods
      .transferWarranty(comprador.publicKey)
      .accounts({
        owner: owner.publicKey,
        warrantyAccount: warrantyPda,
      })
      .rpc();

    const account = await program.account.warrantyAccount.fetch(warrantyPda);
    console.log(
      "   [~] Garantía transferida. Nuevo dueño:",
      account.owner.toString()
    );
  });

  it("4. DELETE - Elimina la garantía y recupera los lamports", async () => {
    const transferTx = new anchor.web3.Transaction().add(
      anchor.web3.SystemProgram.transfer({
        fromPubkey: owner.publicKey,
        toPubkey: comprador.publicKey,
        lamports: 100000000,
      })
    );
    await provider.sendAndConfirm(transferTx);

    await program.methods
      .deleteWarranty()
      .accounts({
        owner: comprador.publicKey,
        warrantyAccount: warrantyPda,
      })
      .signers([comprador])
      .rpc();

    try {
      await program.account.warrantyAccount.fetch(warrantyPda);
    } catch (error) {
      console.log(
        "   [✔] Confirmado: La cuenta ha sido destruida y el 'rent' devuelto."
      );
    }
  });
});
