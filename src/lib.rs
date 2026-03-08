use anchor_lang::prelude::*;

// Reemplaza esto con el ID que te genere `anchor keys sync`
declare_id!("GSCEFYUCqFFRykZ7Ej4o4ULGNB8G9f7QEW5GcwQmFoiy");

#[program]
pub mod hardware_warranty {
    use super::*;

    // CREATE: Registra un nuevo equipo y su garantía
    pub fn create_warranty(
        ctx: Context<CreateWarranty>,
        brand: String,
        model: String,
        serial_number: String,
        expiration_timestamp: i64,
    ) -> Result<()> {
        let warranty = &mut ctx.accounts.warranty_account;

        warranty.owner = ctx.accounts.owner.key();
        warranty.brand = brand;
        warranty.model = model;
        warranty.serial_number = serial_number;
        warranty.expiration_timestamp = expiration_timestamp;

        msg!(
            "Garantía registrada para el equipo: {} {}",
            warranty.brand,
            warranty.model
        );
        Ok(())
    }

    // READ: Imprime los datos almacenados en la cuenta PDA en los logs de la transacción
    pub fn read_warranty(ctx: Context<ReadWarranty>) -> Result<()> {
        let warranty = &ctx.accounts.warranty_account;

        msg!("--- Leyendo Garantía desde la Blockchain ---");
        msg!("Dueño: {}", warranty.owner);
        msg!("Marca: {}", warranty.brand);
        msg!("Modelo: {}", warranty.model);
        msg!("Número serial: {}", warranty.serial_number);
        msg!(
            "Fecha de expiración (timestamp): {}",
            warranty.expiration_timestamp
        );

        Ok(())
    }

    // UPDATE: Transfiere la garantía a un nuevo dueño (ej. venta de segunda mano)
    pub fn transfer_warranty(ctx: Context<UpdateWarranty>, new_owner: Pubkey) -> Result<()> {
        let warranty = &mut ctx.accounts.warranty_account;

        require!(
            warranty.owner == ctx.accounts.owner.key(),
            WarrantyError::Unauthorized
        );

        warranty.owner = new_owner;
        msg!("Garantía transferida exitosamente al nuevo propietario.");
        Ok(())
    }

    // DELETE: Elimina el registro cuando el equipo se desecha (recupera los lamports)
    pub fn delete_warranty(_ctx: Context<DeleteWarranty>) -> Result<()> {
        msg!("Registro de garantía eliminado. Lamports devueltos al propietario.");
        Ok(())
    }
} 

//  ESTRUCTURAS DE CONTEXTO (Accounts) 

#[derive(Accounts)]
#[instruction(brand: String, model: String, serial_number: String)]
pub struct CreateWarranty<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,

    #[account(
        init,
        payer = owner,
        space = 8 + 32 + (4 + 50) + (4 + 50) + (4 + 50) + 8, 
        seeds = [b"warranty", owner.key().as_ref(), serial_number.as_bytes()],
        bump
    )]
    pub warranty_account: Account<'info, WarrantyAccount>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ReadWarranty<'info> {
    /// No necesita ser mutable (`mut`) porque solo consultamos.
    pub warranty_account: Account<'info, WarrantyAccount>,
}

#[derive(Accounts)]
pub struct UpdateWarranty<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(mut, has_one = owner)]
    pub warranty_account: Account<'info, WarrantyAccount>,
}

#[derive(Accounts)]
pub struct DeleteWarranty<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(mut, has_one = owner, close = owner)]
    pub warranty_account: Account<'info, WarrantyAccount>,
}

//  ESTRUCTURA DE DATOS (El "Modelo" de la base de datos) 

#[account]
pub struct WarrantyAccount {
    pub owner: Pubkey,
    pub brand: String,
    pub model: String,
    pub serial_number: String,
    pub expiration_timestamp: i64,
}

// --- MANEJO DE ERRORES ---

#[error_code]
pub enum WarrantyError {
    #[msg(
        "No estás autorizado para modificar esta garantía. Solo el propietario puede hacerlo."
    )]
    Unauthorized,
}
