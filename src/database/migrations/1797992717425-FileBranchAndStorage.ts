import { MigrationInterface, QueryRunner } from 'typeorm';

export class FileBranchAndStorage1797992717425 implements MigrationInterface {
  name = 'FileBranchAndStorage1797992717425';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`authority\` DROP FOREIGN KEY \`FK_5d2ef6d32384fc743418c66d382\``,
    );
    await queryRunner.query(
      `DROP INDEX \`SEARCH_BRANCH_MENU\` ON \`authority\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`authority\` CHANGE \`memberId\` \`memberId\` int NOT NULL COMMENT 'Member ID'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`file\` CHANGE \`storage\` \`storage\` enum ('s3') NOT NULL COMMENT 'Storage type' DEFAULT 's3'`,
    );
    await queryRunner.query(
      `CREATE INDEX \`SEARCH_BRANCH_MENU\` ON \`authority\` (\`memberId\`, \`branchId\`)`,
    );
    await queryRunner.query(
      `CREATE INDEX \`BRANCH_LIST\` ON \`file\` (\`branchId\`, \`id\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`authority\` ADD CONSTRAINT \`FK_5d2ef6d32384fc743418c66d382\` FOREIGN KEY (\`memberId\`) REFERENCES \`member\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`file\` ADD CONSTRAINT \`FK_f675087824f75e29e33c8fea620\` FOREIGN KEY (\`branchId\`) REFERENCES \`branch\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`file\` DROP FOREIGN KEY \`FK_f675087824f75e29e33c8fea620\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`authority\` DROP FOREIGN KEY \`FK_5d2ef6d32384fc743418c66d382\``,
    );
    await queryRunner.query(`DROP INDEX \`BRANCH_LIST\` ON \`file\``);
    await queryRunner.query(
      `DROP INDEX \`SEARCH_BRANCH_MENU\` ON \`authority\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`file\` CHANGE \`storage\` \`storage\` enum ('s3', 'disk') NOT NULL COMMENT 'Storage type (s3, disk)' DEFAULT 's3'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`authority\` CHANGE \`memberId\` \`memberId\` int NOT NULL COMMENT 'Menu ID'`,
    );
    await queryRunner.query(
      `CREATE INDEX \`SEARCH_BRANCH_MENU\` ON \`authority\` (\`memberId\`, \`branchId\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`authority\` ADD CONSTRAINT \`FK_5d2ef6d32384fc743418c66d382\` FOREIGN KEY (\`memberId\`) REFERENCES \`member\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
