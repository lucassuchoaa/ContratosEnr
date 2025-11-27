import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Criando primeiro SuperAdmin...\n');

  // Verificar se roles existem
  const superAdminRole = await prisma.role.findFirst({
    where: { name: 'SuperAdmin' },
  });

  if (!superAdminRole) {
    console.error('❌ Erro: Execute primeiro o seed de roles:');
    console.error('   npx tsx prisma/seed-roles.ts\n');
    process.exit(1);
  }

  // Dados do primeiro usuário
  const email = 'admin@empresa.com'; // ALTERE AQUI
  const password = 'admin123'; // ALTERE AQUI
  const name = 'Super Admin';

  // Verificar se usuário já existe
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    console.log(`⚠️  Usuário ${email} já existe!\n`);
    console.log('Detalhes:');
    console.log(`   ID: ${existingUser.id}`);
    console.log(`   Nome: ${existingUser.name}`);
    console.log(`   Email: ${existingUser.email}`);
    console.log(`   Role: ${existingUser.roleId ? 'Configurada' : 'Sem role'}\n`);

    // Atualizar para SuperAdmin se não tiver role
    if (!existingUser.roleId) {
      await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          roleId: superAdminRole.id,
          isActive: true,
        },
      });
      console.log('✅ Usuário atualizado para SuperAdmin!\n');
    }
    return;
  }

  // Hash da senha
  const hashedPassword = await bcrypt.hash(password, 10);

  // Criar usuário
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name,
      roleId: superAdminRole.id,
      isActive: true,
      approved: true,
    },
  });

  console.log('✅ SuperAdmin criado com sucesso!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📧 Email: ' + email);
  console.log('🔑 Senha: ' + password);
  console.log('👤 Nome: ' + name);
  console.log('🛡️  Role: SuperAdmin');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('⚠️  IMPORTANTE: Altere a senha após o primeiro login!\n');
  console.log('🌐 Acesse: http://localhost:5174/admin/login\n');
}

main()
  .catch((e) => {
    console.error('❌ Erro:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
