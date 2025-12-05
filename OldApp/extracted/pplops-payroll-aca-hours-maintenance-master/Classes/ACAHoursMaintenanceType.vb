'========================== NOTE: This class will need to be kept in sync with any table field changes. ==============================
<Serializable>
Public Class HoursMaintenanceItem
    Public Property homInsertRunID As Integer
    Public Property homEmployeeNumber As String
    Public Property homCompanyCode As String
    Public Property homNameFull As String
    Public Property homGenNumber As String
    Public Property homPerControl As String
    Public Property homDocumentNumber As String
    Public Property homPayDate As Date
    Public Property homTotEarnAmt As Decimal
    ' New fields
    Public Property homGrossPay As Decimal
    Public Property homPayRate As Decimal

    Public Property homPeriodStartDate As Date
    Public Property homPeriodEndDate As Date
    Public Property homHours As Decimal
    Public Property hotTypeDesc As String
    Public Property homIncludeExclude As String
    Public Property homNewPeriodStartDate As Date?
    Public Property homNewPeriodEndDate As Date?
    Public Property homNewHours As Decimal?
    Public Property homTypeCode As String
    ' new fields
    Public Property homNewPayDate As Date?
    Public Property homNewPayRate As Decimal?
    Public Property homNewGrossPay As Decimal?

    'Previous Info
    Public Property apyHoursWorked As Decimal?
    Public Property apyGrossPay As Decimal?
    Public Property apyPayRate As Decimal?
    Public Property apyPayDate As Date?

    ' Sum cur hours/gross with previous info
    Public Property SumPrevSentHoursAndGrossWithCurrent As Boolean
End Class

<Serializable>
Public Class PayPeriodDates
    Public Property periodStartDt As Date
    Public Property periodEndDt As Date
End Class

Public Class PreviousInfoUpdateItem
    Public Property apyHoursWorked As Decimal?
    Public Property apyGrossPay As Decimal?
    Public Property apyPayRate As Decimal?
    Public Property apyPayDate As Date?
End Class
