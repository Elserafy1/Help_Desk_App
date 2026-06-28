import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding HelpDesk Lite database...');

  const passwordHash = async (pw) => bcrypt.hash(pw, 10);

  const employee = await prisma.user.upsert({
    where: { email: 'employee@demo.com' },
    update: {},
    create: {
      fullName: 'Demo Employee',
      email: 'employee@demo.com',
      passwordHash: await passwordHash('Employee123!'),
      role: 'EMPLOYEE',
      department: 'Marketing',
      phone: '555-0100',
    },
  });

  const support = await prisma.user.upsert({
    where: { email: 'support@helpdesklite.com' },
    update: {},
    create: {
      fullName: 'Support Agent',
      email: 'support@helpdesklite.com',
      passwordHash: await passwordHash('Support123!'),
      role: 'SUPPORT',
      department: 'IT Support',
      phone: '555-0200',
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@helpdesklite.com' },
    update: {},
    create: {
      fullName: 'System Manager',
      email: 'manager@helpdesklite.com',
      passwordHash: await passwordHash('Manager123!'),
      role: 'MANAGER',
      department: 'Operations',
      phone: '555-0300',
    },
  });

  const faqCount = await prisma.fAQ.count();
  if (faqCount === 0) {
    await prisma.fAQ.createMany({
      data: [
        {
          question: 'How can I reset my password?',
          answer: 'Go to your Profile page and use Change Password. If you are locked out, contact IT Support to create a ticket under Password / Login Issue.',
          category: 'Account Access',
          createdById: support.id,
        },
        {
          question: 'How can I request software access?',
          answer: 'Submit a new ticket with category Software Issue or Account Access. Include the application name, business reason, and your manager approval if required.',
          category: 'Software Issue',
          createdById: support.id,
        },
        {
          question: 'How do I track my submitted ticket?',
          answer: 'After login, open My Tickets from the sidebar. Click any ticket to view status, comments, and activity history in real time.',
          category: 'General Support',
          createdById: manager.id,
        },
      ],
    });
  }

  const ticketCount = await prisma.ticket.count();
  if (ticketCount === 0) {
    const t1 = await prisma.ticket.create({
      data: {
        ticketNumber: 'TEMP',
        title: 'Cannot access shared drive',
        description: 'I get permission denied when opening the Marketing shared folder since this morning.',
        category: 'IT_SUPPORT',
        priority: 'HIGH',
        status: 'NEW',
        createdById: employee.id,
      },
    });
    await prisma.ticket.update({
      where: { id: t1.id },
      data: { ticketNumber: `HD-${String(t1.id).padStart(5, '0')}` },
    });

    const t2 = await prisma.ticket.create({
      data: {
        ticketNumber: 'TEMP',
        title: 'Need Adobe Acrobat license',
        description: 'Please assign an Adobe Acrobat Pro license for PDF editing on my laptop.',
        category: 'SOFTWARE_ISSUE',
        priority: 'MEDIUM',
        status: 'IN_PROGRESS',
        createdById: employee.id,
        assignedToId: support.id,
      },
    });
    await prisma.ticket.update({
      where: { id: t2.id },
      data: { ticketNumber: `HD-${String(t2.id).padStart(5, '0')}` },
    });

    const t3 = await prisma.ticket.create({
      data: {
        ticketNumber: 'TEMP',
        title: 'VPN disconnects frequently',
        description: 'VPN drops every 10-15 minutes. Need more details on network setup.',
        category: 'IT_SUPPORT',
        priority: 'URGENT',
        status: 'WAITING_FOR_USER',
        createdById: employee.id,
        assignedToId: support.id,
      },
    });
    await prisma.ticket.update({
      where: { id: t3.id },
      data: { ticketNumber: `HD-${String(t3.id).padStart(5, '0')}` },
    });

    const t4 = await prisma.ticket.create({
      data: {
        ticketNumber: 'TEMP',
        title: 'Password reset completed',
        description: 'Unable to login after password expiry. Reset was requested yesterday.',
        category: 'PASSWORD_LOGIN',
        priority: 'LOW',
        status: 'RESOLVED',
        createdById: employee.id,
        assignedToId: support.id,
        resolvedAt: new Date(),
      },
    });
    await prisma.ticket.update({
      where: { id: t4.id },
      data: { ticketNumber: `HD-${String(t4.id).padStart(5, '0')}` },
    });

    const tickets = [t1, t2, t3, t4];
    for (const t of tickets) {
      await prisma.ticketActivity.create({
        data: {
          ticketId: t.id,
          userId: employee.id,
          action: 'Ticket created',
          details: `Ticket HD-${String(t.id).padStart(5, '0')} created`,
        },
      });
    }

    await prisma.ticketComment.create({
      data: {
        ticketId: t3.id,
        userId: support.id,
        comment: 'Can you confirm whether this happens on office Wi-Fi, home network, or both?',
        isInternal: false,
      },
    });

    await prisma.ticketComment.create({
      data: {
        ticketId: t2.id,
        userId: support.id,
        comment: 'Checking available licenses in software portal.',
        isInternal: true,
      },
    });
  }

  console.log('Seed completed.');
  console.log('Demo accounts:');
  console.log('  Employee: employee@demo.com / Employee123!');
  console.log('  Support:  support@helpdesklite.com / Support123!');
  console.log('  Manager:  manager@helpdesklite.com / Manager123!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
