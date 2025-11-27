import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Criar usuário admin padrão
  const hashedPassword = await bcrypt.hash('Admin123!@#', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@sistema.com.br' },
    update: {},
    create: {
      email: 'admin@sistema.com.br',
      password: hashedPassword,
      name: 'Administrador',
      role: 'admin',
      isActive: true,
    },
  });

  console.log('Admin user created:', admin.email);

  // Criar templates padrão
  const templates = [
    {
      name: 'Contrato de Saúde - Básico',
      description: 'Template padrão para contratos de plano de saúde básico',
      templateType: 'saude_basico',
      variables: JSON.stringify([
        'company.razaoSocial',
        'company.cnpj',
        'company.endereco',
        'representatives',
        'contract.quantidadePotencialVidas',
        'contract.totalVidasPrometidas',
        'contract.cashback',
      ]),
      content: 'Template básico de saúde',
      isActive: true,
    },
    {
      name: 'Contrato de Saúde - Completo',
      description: 'Template completo para contratos de plano de saúde empresarial',
      templateType: 'saude_completo',
      variables: JSON.stringify([
        'company.razaoSocial',
        'company.cnpj',
        'company.endereco',
        'representatives',
        'contract.quantidadePotencialVidas',
        'contract.totalVidasPrometidas',
        'contract.cashback',
        'contract.cronogramaImplantacao',
      ]),
      content: 'Template completo de saúde',
      isActive: true,
    },
  ];

  for (const template of templates) {
    await prisma.contractTemplate.upsert({
      where: { templateType: template.templateType },
      update: {},
      create: template,
    });
    console.log('Template created:', template.name);
  }

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
