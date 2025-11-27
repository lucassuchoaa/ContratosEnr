import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Criando roles padrão...');

  // Criar roles padrão
  const superAdminRole = await prisma.role.upsert({
    where: { name: 'SuperAdmin' },
    update: {},
    create: {
      name: 'SuperAdmin',
      level: 0,
      description: 'Acesso total ao sistema',
      permissions: JSON.stringify({
        cnpjQuery: {
          enabled: true,
          monthlyLimit: null, // ilimitado
        },
        exportExcel: true,
        exportHubspot: true,
        viewTeamHistory: true,
        userManagement: true,
        preApproveUsers: true,
        viewLogs: true,
        contractAccess: true,
        systemSettings: true,
      }),
      isActive: true,
    },
  });

  const adminRole = await prisma.role.upsert({
    where: { name: 'Admin' },
    update: {},
    create: {
      name: 'Admin',
      level: 1,
      description: 'Administrador com acesso amplo',
      permissions: JSON.stringify({
        cnpjQuery: {
          enabled: true,
          monthlyLimit: null, // ilimitado
        },
        exportExcel: true,
        exportHubspot: true,
        viewTeamHistory: true,
        userManagement: false,
        preApproveUsers: true,
        viewLogs: false,
        contractAccess: true,
        systemSettings: false,
      }),
      isActive: true,
    },
  });

  const managerRole = await prisma.role.upsert({
    where: { name: 'Manager' },
    update: {},
    create: {
      name: 'Manager',
      level: 2,
      description: 'Gerente com limites mensais',
      permissions: JSON.stringify({
        cnpjQuery: {
          enabled: true,
          monthlyLimit: 500,
        },
        exportExcel: true,
        exportHubspot: true,
        viewTeamHistory: false,
        userManagement: false,
        preApproveUsers: false,
        viewLogs: false,
        contractAccess: true,
        systemSettings: false,
      }),
      isActive: true,
    },
  });

  const userRole = await prisma.role.upsert({
    where: { name: 'User' },
    update: {},
    create: {
      name: 'User',
      level: 3,
      description: 'Usuário padrão com acesso limitado',
      permissions: JSON.stringify({
        cnpjQuery: {
          enabled: true,
          monthlyLimit: 100,
        },
        exportExcel: true,
        exportHubspot: false,
        viewTeamHistory: false,
        userManagement: false,
        preApproveUsers: false,
        viewLogs: false,
        contractAccess: false,
        systemSettings: false,
      }),
      isActive: true,
    },
  });

  console.log('✅ Roles criadas:', {
    superAdminRole: superAdminRole.name,
    adminRole: adminRole.name,
    managerRole: managerRole.name,
    userRole: userRole.name,
  });

  // Migrar usuários existentes para SuperAdmin role
  const existingUsers = await prisma.user.findMany({
    where: { roleId: null },
  });

  if (existingUsers.length > 0) {
    console.log(`\n🔄 Migrando ${existingUsers.length} usuário(s) existente(s)...`);

    for (const user of existingUsers) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          roleId: superAdminRole.id,
          approved: true, // Aprovar usuários existentes
        },
      });
      console.log(`✅ Usuário ${user.email} migrado para SuperAdmin`);
    }
  }

  console.log('\n✨ Seed concluído com sucesso!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Erro no seed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
