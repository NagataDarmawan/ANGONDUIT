-- AlterTable
ALTER TABLE `ipotracker` ADD COLUMN `soldFee` DECIMAL(18, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `soldPrice` DECIMAL(18, 2) NULL;
