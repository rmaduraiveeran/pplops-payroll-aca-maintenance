USE [Ashley]
GO
/****** Object:  StoredProcedure [dbo].[usp_ACAEquifaxHrUpdateMaintenanceRecords]    Script Date: 12/8/2016 2:56:11 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
-- =============================================
-- Author:		Carl Genrich
-- Create date: 06/02/2016
-- Description:	Updates ACA Maintenance records.

-- Author:		Josh Alameida
-- Create date: 12/08/2016
-- Description:	Updated item.query('homNewPayRate').value data type to decimal(16,6)
-- =============================================
ALTER PROCEDURE [dbo].[usp_ACAEquifaxHrUpdateMaintenanceRecords] 
	-- Add the parameters for the stored procedure here
	@dataXml Xml
AS
BEGIN
	-- SET NOCOUNT ON added to prevent extra result sets from
	-- interfering with SELECT statements.
	SET NOCOUNT ON;

    -- Insert statements for procedure here
    
    -- Need to check if any the current pay period record(s) have been sent before updating if so throw exception back to caller.
    DECLARE @CanUpdate Bit = 1

    IF (Select Count(homUsedInRunID) 
        From Ashley.dbo.tblACAEquifaxHoursMaintenance hm
        Join (Select item.query('homGenNumber').value('.', 'char(12)') homGenNumber
                    ,item.query('homInsertRunID').value('.','int') homInsertRunID
                    ,item.query('homPeriodEndDate').value('.', 'datetime') homPeriodEndDate
              FROM @dataXml.nodes('ACAHoursMaintenance/Record') AS xmlAlias(item)) ip On (hm.homGenNumber = ip.homGenNumber
                                                                                            And hm.homInsertRunID = ip.homInsertRunID
                                                                                            And hm.homPeriodEndDate = ip.homPeriodEndDate)
        Where hm.homUsedInRunID Is Not NULL) > 0
    BEGIN
        Set @CanUpdate = 0
    END

    -- Do the update if we can
    IF @CanUpdate = 1
    BEGIN
        UPDATE Ashley.dbo.tblACAEquifaxHoursMaintenance
            SET homIncludeExclude = item.query('homIncludeExclude').value('.', 'char(1)'),
                homNewPeriodStartDate = CASE WHEN LEN(item.query('homNewPeriodStartDate').value('.', 'varchar(25)')) > 0 THEN item.query('homNewPeriodStartDate').value('.', 'datetime')
                                            ELSE NULL END,

                homNewPeriodEndDate = CASE WHEN LEN(item.query('homNewPeriodEndDate').value('.', 'varchar(25)')) > 0 THEN item.query('homNewPeriodEndDate').value('.', 'datetime')
                                        ELSE NULL END,

                homNewHours = CASE WHEN ISNUMERIC(item.query('homNewHours').value('.', 'varchar(12)')) = 1 THEN item.query('homNewHours').value('.', 'decimal(10,2)')
                                ELSE NULL END,

				homNewPayDate = CASE WHEN LEN(item.query('homNewPayDate').value('.', 'varchar(25)')) > 0 THEN item.query('homNewPayDate').value('.', 'datetime')
                                    ELSE NULL END,

				homNewPayRate = CASE WHEN ISNUMERIC(item.query('homNewPayRate').value('.', 'varchar(22)')) = 1 THEN item.query('homNewPayRate').value('.', 'decimal(16,6)')
									ELSE NULL END,

				homNewGrossPay = CASE WHEN ISNUMERIC(item.query('homNewGrossPay').value('.', 'varchar(12)')) = 1 THEN item.query('homNewGrossPay').value('.', 'decimal(10,2)')
									ELSE NULL END

        FROM @dataXml.nodes('ACAHoursMaintenance/Record') AS xmlAlias(item)

        WHERE homInsertRunID = item.query('homInsertRunID').value('.','int')
            AND homGenNumber = item.query('homGenNumber').value('.', 'varchar(12)')
            AND homPeriodEndDate = item.query('homPeriodEndDate').value('.', 'datetime')
	END

    Select @CanUpdate
END
