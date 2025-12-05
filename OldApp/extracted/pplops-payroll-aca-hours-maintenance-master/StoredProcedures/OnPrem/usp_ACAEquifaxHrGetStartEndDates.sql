USE [Ashley]
GO
/****** Object:  StoredProcedure [dbo].[usp_ACAHrGetStartEndDates]    Script Date: 7/8/2015 3:15:08 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
-- =============================================
-- Author:		Carl Genrich
-- Create date: 05/31/2015
-- Description:	Retrieves Start & End Dates for ACA Hours Maintenance App.
-- =============================================
CREATE PROCEDURE [dbo].[usp_ACAEquifaxHrGetStartEndDates] 
	-- Add the parameters for the stored procedure here
AS
BEGIN
	-- SET NOCOUNT ON added to prevent extra result sets from
	-- interfering with SELECT statements.
	SET NOCOUNT ON;

    SELECT *
    FROM OPENQUERY(ULTIPRO_SAAS, 'SELECT acaKey,acaValue1
                                    FROM [ULTIPRO_ASHLEY].[dbo].[U_tblACAEquifaxHoursControlList]
                                    WHERE acaKey IN (''PERIODENDDATE'', ''PERIODSTARTDATE'')')
END
