USE [Ashley]
GO
/****** Object:  StoredProcedure [dbo].[usp_ACAEquifaxHrMaintenanceGetRecords]    Script Date: 10/31/2016 3:45:40 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


-- =============================================
-- Author:		Carl Genrich
-- Create date: 06/03/2015
-- Description:	Retrieves employee payroll records that need to be updated manually for benefits.

-- Author:		Josh Alameida
-- Change date: 10/31/2016
-- Description:	Added new field hot.hotSumPrevSentHrsGrossWithCur to result set; adjusted how the previously sent data
--              gets returned
-- =============================================
ALTER PROCEDURE [dbo].[usp_ACAEquifaxHrMaintenanceGetRecords] 
    @GetOnlyUnMaintained bit
AS
BEGIN
	-- SET NOCOUNT ON added to prevent extra result sets from
	-- interfering with SELECT statements.
	SET NOCOUNT ON;

    -- Insert statements for procedure here

    CREATE TABLE #ACAEquifaxHoursControlList(
	    [acaKey] [varchar](25) NOT NULL,
	    [acaValue1] [varchar](100) NOT NULL,
        )

    INSERT INTO #ACAEquifaxHoursControlList
        EXEC Ashley.dbo.usp_ACAEquifaxHrGetStartEndDates

    DECLARE @PayPeriodEndDate DATE = CONVERT(Date, (Select acaValue1 
                                                        From #ACAEquifaxHoursControlList
                                                        Where acaKey = 'PERIODENDDATE'))

    SELECT homInsertRunID
            ,homEmployeeNumber
            ,homCompanyCode
            ,(homNameLast + ', ' + homNameFirst) As homNameFull
            ,homGenNumber
            ,homPerControl
            ,homDocumentNumber
            ,homPayDate
            ,homTotEarnAmt
            ,homPeriodStartDate
            ,homPeriodEndDate
            ,homHours
            ,PrevSentData.apyHoursWorked 
            ,hot.hotTypeDesc
            ,homIncludeExclude
            ,homNewPeriodStartDate
            ,homNewPeriodEndDate
            ,homNewHours
            ,homTypeCode
			,homGrossPay
			,homPayRate
			,homNewGrossPay
			,homNewPayDate
			,homNewPayRate
			,PrevSentData.apyGrossPay
			,PrevSentData.apyPayDate
			,hot.hotSumPrevSentHrsGrossWithCur
    FROM Ashley.dbo.tblACAEquifaxHoursMaintenance hom
    INNER JOIN Ashley.dbo.tblACAEquifaxHoursMaintenanceTypes hot 
		ON hom.homTypeCode = hot.hotTypeCode
  --  LEFT JOIN (SELECT HFR.apyEmployeeId, HFR.apyPayPeriodendDate, HFR.apyHoursWorked, HFR.apyGrossPay, HFR.apyPayDate
  --              FROM tblACAEquifaxPayrollRecords_RunHistory HFR
  --              INNER JOIN (SELECT apyEmployeeId, apyPayPeriodendDate, MAX(tblACAEquifaxPayrollRecords_RunHistory.dtea) dtea
  --                          FROM Ashley.dbo.tblACAEquifaxHoursMaintenance
  --                          INNER JOIN tblACAEquifaxPayrollRecords_RunHistory
  --                              on homEEID = apyEmployeeId
  --                              and homPeriodEndDate = CONVERT(datetime, apyPayPeriodendDate)
  --                          WHERE homRunPeriodEndDate = @PayPeriodEndDate
  --                              and homTypeCode <> 'NSP'
		--						and homUsedInRunID IS NULL
  --                          GROUP BY apyEmployeeId, apyPayPeriodendDate) LastSent
  --                      on HFR.apyEmployeeId = LastSent.apyEmployeeId
		--				and HFR.apyPayPeriodendDate = LastSent.apyPayPeriodendDate
  --                      and HFR.dtea = LastSent.dtea) HoursLastSent
		--ON hom.homEEID = HoursLastSent.apyEmployeeId
		--AND hom.homPeriodEndDate = CONVERT(datetime, HoursLastSent.apyPayPeriodendDate)
		--AND hom.homTypeCode <> 'NSP'
	LEFT JOIN (SELECT LastPerData.apyEmployeeId, LastPerData.apyPayPeriodendDate, LastPerData.apyHoursWorked, LastPerData.apyGrossPay, LastPerData.apyPayDate
			   FROM tblACAEquifaxPayrollRecords_RunHistory LastPerData
			   INNER JOIN (SELECT apyEmployeeId, apyPayPeriodendDate, MAX(apyFileCreateRunId) apyFileCreateRunId
						   FROM tblACAEquifaxPayrollRecords_RunHistory
						   GROUP BY apyEmployeeId, apyPayPeriodendDate) LastPer
				   on LastPerData.apyEmployeeId = LastPer.apyEmployeeId
				   and LastPerData.apyPayPeriodendDate = LastPer.apyPayPeriodendDate
				   and LastPerData.apyFileCreateRunId = LastPer.apyFileCreateRunId) PrevSentData
		on hom.homEEID = PrevSentData.apyEmployeeId
		and (CASE WHEN hom.homNewPeriodEndDate IS NOT NULL THEN hom.homNewPeriodEndDate ELSE hom.homPeriodEndDate END) = PrevSentData.apyPayPeriodendDate
		and (hom.homTypeCode <> 'NSP' or hom.homIncludeExclude = 'I') -- Only show prev sent info where type not equal to non standard pay period or already set to include
	WHERE hom.homRunPeriodEndDate = @PayPeriodEndDate
        and hom.homUsedInRunID IS NULL
        -- Return all records for this Run Or only the ones that have not been edited.
        And (@GetOnlyUnMaintained = 0 Or (@GetOnlyUnMaintained = 1 And hom.homIncludeExclude Is Null))
    ORDER BY homIncludeExclude, homPeriodStartDate, homEmployeeNumber   

    DROP TABLE #ACAEquifaxHoursControlList

END



