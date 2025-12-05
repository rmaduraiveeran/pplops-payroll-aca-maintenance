USE [Ashley]
GO

/****** Object:  Table [dbo].[tblACAHoursMaintenance]    Script Date: 5/26/2016 2:26:22 PM ******/
SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO

SET ANSI_PADDING ON
GO

CREATE TABLE [dbo].[tblACAEquifaxHoursMaintenance](
	[homInsertRunID] [int] NOT NULL,
	[homRunPeriodEndDate] [datetime] NOT NULL,
	[homEEID] [varchar](12) NOT NULL,
	[homCoID] [char](5) NOT NULL,
	[homEmployeeNumber] [varchar](6) NOT NULL,
	[homCompanyCode] [varchar](3) NOT NULL,
	[homNameFirst] [varchar](50) NOT NULL,
	[homNameLast] [varchar](50) NOT NULL,
	[homGenNumber] [varchar](12) NOT NULL,
	[homPerControl] [varchar](9) NOT NULL,
	[homDocumentNumber] [varchar](10) NOT NULL,
	
	[homGrossPay] [money] NOT NULL,
	[homPayDate] [datetime] NOT NULL,
	[homPayRate] decimal(16,6) NOT NULL,

	[homTotEarnAmt] [money] NOT NULL,

	[homPeriodStartDate] [datetime] NOT NULL,
	[homPeriodEndDate] [datetime] NOT NULL,
	[homHours] [decimal](10, 2) NOT NULL,
	[homTypeCode] [varchar](10) NOT NULL,

	[homIncludeExclude] [char](1) NULL,
	[homNewPeriodStartDate] [datetime] NULL,
	[homNewPeriodEndDate] [datetime] NULL,
	[homNewHours] [decimal](10, 2) NULL,

	[homNewPayDate] [datetime] NULL,
	[homNewPayRate] decimal(16,6) NULL,
	[homNewGrossPay] [money] NULL,


	[homUsedInRunID] [int] NULL,
 CONSTRAINT [PK_tblACAEquifaxHoursMaintenance] PRIMARY KEY CLUSTERED 
(
	[homGenNumber] ASC,
	[homInsertRunID] ASC,
	[homPeriodEndDate] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON) ON [PRIMARY]
) ON [PRIMARY]

GO

SET ANSI_PADDING OFF
GO


