USE [Ashley]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
-- =============================================
-- Author:		Carl Genrich
-- Create date: 06/03/2016
-- Description:	Retrieves previous Data sent
-- =============================================
CREATE PROCEDURE [dbo].[usp_ACAEquifaxHrMaintenanceGetPreviousInfoSent] 
	-- Add the parameters for the stored procedure here
   @GenNumber varchar(12)
   ,@PeriodEndDate datetime     
AS
BEGIN
	-- SET NOCOUNT ON added to prevent extra result sets from
	-- interfering with SELECT statements.
	SET NOCOUNT ON;

    -- Insert statements for procedure here
    DECLARE @PeriodEnd char(8) = Convert(char(8), @PeriodEndDate, 112) -- 112 returns the date format of yyyyMMdd

    SELECT FR.apyHoursWorked
		  , FR.apyGrossPay
		  , FR.apyPayRate
		  , FR.apyPayDate
    
	FROM tblACAEquifaxPayrollRecords_RunHistory FR (nolock)
    INNER JOIN (SELECT apyEmployeeId
                      , MAX(apyFileCreateRunId) apyFileCreateRunId
                      , apyPayPeriodendDate
                      --, MAX(horInsertRunID) horInsertRunID
                     FROM tblACAEquifaxPayrollRecords_RunHistory (nolock)
                     INNER JOIN tblACAEquifaxHoursMaintenance (nolock)
                      on apyEmployeeId = homEEID
                     WHERE homGenNumber = @GenNumber
                      and apyPayPeriodendDate = @PeriodEnd
                     GROUP BY apyEmployeeId, apyPayPeriodendDate) PSH
                   on FR.apyEmployeeId = PSH.apyEmployeeId
                   and FR.apyPayPeriodendDate = PSH.apyPayPeriodendDate
                   and FR.apyFileCreateRunId = PSH.apyFileCreateRunId

END
