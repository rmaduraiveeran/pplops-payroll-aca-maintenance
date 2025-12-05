Use Ashley
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
-- =============================================
-- Author:		Carl Genrich
-- Create date: 07/09/2015
-- Description:	Checks for unmaintained records in the tblACAHoursMaintenance.
-- =============================================
CREATE PROCEDURE dbo.usp_ACAEquifaxHrHasUnmaintenancedRecords 
	-- Add the parameters for the stored procedure here
    @RunPeriodEndDate DateTime

AS
BEGIN
	-- SET NOCOUNT ON added to prevent extra result sets from
	-- interfering with SELECT statements.
	SET NOCOUNT ON;

    -- Insert statements for procedure here
    DECLARE @Return_Value Bit = 0

    -- two run IDs tied to same run period end date
    -- at least one record include/exclude is null

    IF ISNULL((Select Count(Distinct homInsertRunID)
                From tblACAEquifaxHoursMaintenance (nolock)
                Inner Join tblACAEquifaxRunLog (nolock)
                    on homInsertRunID = erlRunID
                where homRunPeriodEndDate = @RunPeriodEndDate
                    and homUsedInRunId IS NULL), 1) > 1
        And
        EXISTS (Select homGenNumber
                    From tblACAEquifaxHoursMaintenance (nolock)
                    where homRunPeriodEndDate = @RunPeriodEndDate
                        and homIncludeExclude IS NULL)
        BEGIN
            SET @Return_Value = 1
        END


    Select @Return_Value

END
GO
