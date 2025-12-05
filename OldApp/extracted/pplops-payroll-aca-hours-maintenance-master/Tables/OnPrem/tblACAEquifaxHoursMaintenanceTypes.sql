USE [Ashley]
GO

/****** Object:  Table [dbo].[tblACAEquifaxHoursMaintenanceTypes]    Script Date: 11/3/2016 11:22:27 AM ******/
SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO

SET ANSI_PADDING ON
GO

CREATE TABLE [dbo].[tblACAEquifaxHoursMaintenanceTypes](
	[hotTypeCode] [varchar](10) NOT NULL,
	[hotTypeDesc] [varchar](200) NOT NULL,
	[usra] [varchar](30) NULL,
	[dtea] [datetime] NULL,
	[usrc] [varchar](30) NULL,
	[dtec] [datetime] NULL,
	[hotSumPrevSentHrsGrossWithCur] [bit] NOT NULL,
 CONSTRAINT [PK_tblACAEquifaxHoursMaintenanceTypes] PRIMARY KEY CLUSTERED 
(
	[hotTypeCode] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON) ON [PRIMARY]
) ON [PRIMARY]

GO

SET ANSI_PADDING OFF
GO

ALTER TABLE [dbo].[tblACAEquifaxHoursMaintenanceTypes] ADD  CONSTRAINT [DF_tblACAEquifaxHoursMaintenanceTypes_usra]  DEFAULT (substring(substring(suser_sname(),charindex('\',suser_sname())+(1),(120)),(1),(30))) FOR [usra]
GO

ALTER TABLE [dbo].[tblACAEquifaxHoursMaintenanceTypes] ADD  CONSTRAINT [DF_tblACAEquifaxHoursMaintenanceTypes_dtea]  DEFAULT (getdate()) FOR [dtea]
GO

ALTER TABLE [dbo].[tblACAEquifaxHoursMaintenanceTypes] ADD  CONSTRAINT [DF_tblACAEquifaxHoursMaintenanceTypes_usrc]  DEFAULT (substring(substring(suser_sname(),charindex('\',suser_sname())+(1),(120)),(1),(30))) FOR [usrc]
GO

ALTER TABLE [dbo].[tblACAEquifaxHoursMaintenanceTypes] ADD  CONSTRAINT [DF_tblACAEquifaxHoursMaintenanceTypes_dtec]  DEFAULT (getdate()) FOR [dtec]
GO


