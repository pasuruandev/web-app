import { eq } from 'drizzle-orm';
import { db } from '../index';
import { users } from '../schema';

const SUPER_ADMIN_EMAIL =
  process.env.SEED_SUPERADMIN_EMAIL ?? 'admin@admin.com';
const SUPER_ADMIN_PASSWORD = process.env.SEED_SUPERADMIN_PASSWORD ?? 'password';
const SUPER_ADMIN_NAME = process.env.SEED_SUPERADMIN_NAME ?? 'Admin User';

export async function superAdminSeeder(): Promise<void> {
  const hash = await Bun.password.hash(SUPER_ADMIN_PASSWORD, {
    algorithm: 'bcrypt',
    cost: 12,
  });
  // PHP Hash::make() uses $2y$ prefix; Bun produces $2b$ — both are valid bcrypt but must match
  const hashedPassword = hash.replace(/^\$2b\$/, '$2y$');

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, SUPER_ADMIN_EMAIL))
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(users)
      .set({
        name: SUPER_ADMIN_NAME,
        password: hashedPassword,
        roleAccess: 1,
        accessType: 1,
        updatedAt: new Date(),
      })
      .where(eq(users.email, SUPER_ADMIN_EMAIL));

    console.log(
      `[superAdminSeeder] Updated existing user: ${SUPER_ADMIN_EMAIL}`,
    );
  } else {
    await db.insert(users).values({
      name: SUPER_ADMIN_NAME,
      email: SUPER_ADMIN_EMAIL,
      password: hashedPassword,
      roleAccess: 1,
      accessType: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    console.log(`[superAdminSeeder] Created super admin: ${SUPER_ADMIN_EMAIL}`);
  }
}
