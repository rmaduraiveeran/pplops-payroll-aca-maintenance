Imports System.Collections
Imports System.Collections.Generic
Imports System.Data
Imports System.Xml
Imports Ashley45.CorpSalesSys.Base.DataLayer.DataAccess
Imports System.Data.SqlClient

Public Class DataManager

    Public Shared Function ACAHoursHasUnmaintainedRecords(periodEndDate As String) As Boolean
        Dim params As Collection = Nothing
        Dim bHasUMRecords As Boolean = False

        Try
            params = New Collection()

            params.Add(SetSQLParameterProperties("@RunPeriodEndDate",
                                                                DbType.DateTime,
                                                                periodEndDate,
                                                                Nothing,
                                                                Nothing))

            bHasUMRecords = DirectCast(ExecuteStoredProcedure("UltiPro",
                                                              "Ashley.dbo.usp_ACAEquifaxHrHasUnmaintenancedRecords",
                                                              StoredProcedureReturnType.Scalar,
                                                              params), Boolean)


            Return bHasUMRecords
        Catch ex As Exception
            Throw ex
        End Try

    End Function

    Public Shared Function ACAGetHoursMaintenancePeriodStartEndDates() As PayPeriodDates
        Dim ppDates As PayPeriodDates = Nothing

        Try
            Using tblppDates As DataTable = DirectCast(ExecuteStoredProcedure("UltiPro",
                                                                              "Ashley.dbo.usp_ACAEquifaxHrGetStartEndDates",
                                                                              StoredProcedureReturnType.DataTable,
                                                                              Nothing), DataTable)

                If tblppDates.Rows.Count > 0 Then
                    ppDates = New PayPeriodDates()

                    For Each row As DataRow In tblppDates.Rows
                        Dim keyVal As String = row.Field(Of String)("acaKey")

                        If keyVal = "PERIODENDDATE" Then
                            ppDates.periodEndDt = CType(row.Field(Of String)("acaValue1"), Date)
                        ElseIf keyVal = "PERIODSTARTDATE" Then
                            ppDates.periodStartDt = CType(row.Field(Of String)("acaValue1"), Date)
                        End If
                    Next
                End If

            End Using

            Return ppDates
        Catch ex As Exception
            Throw ex
        End Try

    End Function

    Public Shared Function ACAGetHoursMaintenanceRecords(getOnlyUnMaintained As Boolean, pageSize As Integer, pageIndex As Integer, sortBy As String, sortDirection As String) As DataSet
        Dim params As Collection = Nothing
        'Below line is commented, because the data has been returned as dataset - Version 1.3.0
        'Dim lstHMItems As List(Of HoursMaintenanceItem) = Nothing

        Try
            params = New Collection()

            params.Add(SetSQLParameterProperties("@p_GetOnlyUnMaintained",
                                                  DbType.Boolean,
                                                  getOnlyUnMaintained,
                                                  Nothing,
                                                  Nothing))
            ' Parameter added to hold the value of pagesize - Version 1.3.0
            params.Add(SetSQLParameterProperties("@p_PageSize",
                                                  DbType.Int32,
                                                  pageSize,
                                                  Nothing,
                                                  Nothing))
            'Parameter added to hold the value of page index - Version 1.3.0
            params.Add(SetSQLParameterProperties("@p_PageIndex",
                                                  DbType.Int32,
                                                  pageIndex,
                                                  Nothing,
                                                  Nothing))
            'Parameter added to hold the value of sort expression - Version 1.3.0
            params.Add(SetSQLParameterProperties("@p_SortBy",
                                                  DbType.String,
                                                  sortBy,
                                                  Nothing,
                                                  Nothing))
            'Parameter added to hold the value of sort direction - Version 1.3.0
            params.Add(SetSQLParameterProperties("@p_SortDirection",
                                                  DbType.String,
                                                  sortDirection,
                                                  Nothing,
                                                  Nothing))
            Using tblACAHoursMaintenanceRecords As DataSet = DirectCast(ExecuteStoredProcedure("UltiPro", _
                                                                                                 "Ashley.dbo.usp_ACAEquifaxHrMaintenanceGetRecords_V3", _
                                                                                                StoredProcedureReturnType.DataSet,
                                                                                                 params), DataSet)
                'Below line is commented, because the data has been returned as dataset - Version 1.3.0
                'lstHMItems = (From item In tblACAHoursMaintenanceRecords.AsEnumerable()
                '                Select New HoursMaintenanceItem With
                '                {
                '                    .homInsertRunID = item.Field(Of Integer)("homInsertRunID"),
                '                    .homEmployeeNumber = item.Field(Of String)("homEmployeeNumber"),
                '                    .homCompanyCode = item.Field(Of String)("homCompanyCode"),
                '                    .homNameFull = item.Field(Of String)("homNameFull"),
                '                    .homGenNumber = item.Field(Of String)("homGenNumber"),
                '                    .homPerControl = item.Field(Of String)("homPerControl"),
                '                    .homDocumentNumber = item.Field(Of String)("homDocumentNumber"),
                '                    .homPayDate = item.Field(Of Date)("homPayDate"),
                '                    .homTotEarnAmt = item.Field(Of Decimal)("homTotEarnAmt"),
                '                    .homPeriodStartDate = item.Field(Of Date)("homPeriodStartDate"),
                '                    .homPeriodEndDate = item.Field(Of Date)("homPeriodEndDate"),
                '                    .homHours = item.Field(Of Decimal)("homHours"),
                '                    .apyHoursWorked = item.Field(Of Decimal?)("apyHoursWorked"),
                '                    .hotTypeDesc = item.Field(Of String)("hotTypeDesc"),
                '                    .homIncludeExclude = item.Field(Of String)("homIncludeExclude"),
                '                    .homNewPeriodStartDate = item.Field(Of Date?)("homNewPeriodStartDate"),
                '                    .homNewPeriodEndDate = item.Field(Of Date?)("homNewPeriodEndDate"),
                '                    .homNewHours = item.Field(Of Decimal?)("homNewHours"),
                '                    .homTypeCode = item.Field(Of String)("homTypeCode"),
                '                    .homGrossPay = item.Field(Of Decimal)("homGrossPay"),
                '                    .homPayRate = item.Field(Of Decimal)("homPayRate"),
                '                    .homNewGrossPay = item.Field(Of Decimal?)("homNewGrossPay"),
                '                    .homNewPayRate = item.Field(Of Decimal?)("homNewPayRate"),
                '                    .homNewPayDate = item.Field(Of Date?)("homNewPayDate"),
                '                    .apyPayDate = item.Field(Of Date?)("apyPayDate"),
                '                    .apyGrossPay = item.Field(Of Decimal?)("apyGrossPay"),
                '                    .SumPrevSentHoursAndGrossWithCurrent = item.Field(Of Boolean)("hotSumPrevSentHrsGrossWithCur")
                '                }).ToList()
                ' End Using

                Return tblACAHoursMaintenanceRecords
            End Using
        Catch ex As Exception
            Throw ex
        End Try

    End Function

    Public Shared Function ACAUpdateHoursMaintenanceRecords(rblValue As String,
                                                            lblOPedValue As String,
                                                            nwPStartDt As String,
                                                            txtPedValue As String,
                                                            txtHrValue As String,
                                                            txtPayDateValue As String,
                                                            txtPayRateValue As String,
                                                            txtGrossPayValue As String,
                                                            hidGenNoValue As String,
                                                            hidInsertRunIdValue As String) As Boolean
        Dim params As Collection = Nothing
        Dim bDidUpdate As Boolean = False

        Try

            ' create update xml
            Dim xmlDoc As XmlDocument = New XmlDocument()

            xmlDoc.AppendChild(xmlDoc.CreateElement("ACAHoursMaintenance"))

            Dim xNode As XmlNode = xmlDoc.SelectSingleNode("ACAHoursMaintenance")
            Dim rnode As XmlNode = xNode.AppendChild(xmlDoc.CreateElement("Record"))

            'Keys to update off of.
            rnode.AppendChild(xmlDoc.CreateElement("homInsertRunID")).InnerText = hidInsertRunIdValue
            rnode.AppendChild(xmlDoc.CreateElement("homGenNumber")).InnerText = hidGenNoValue
            rnode.AppendChild(xmlDoc.CreateElement("homPeriodEndDate")).InnerText = lblOPedValue

            rnode.AppendChild(xmlDoc.CreateElement("homIncludeExclude")).InnerText = rblValue
            rnode.AppendChild(xmlDoc.CreateElement("homNewPeriodStartDate")).InnerText = nwPStartDt
            rnode.AppendChild(xmlDoc.CreateElement("homNewPeriodEndDate")).InnerText = txtPedValue
            rnode.AppendChild(xmlDoc.CreateElement("homNewHours")).InnerText = txtHrValue

            rnode.AppendChild(xmlDoc.CreateElement("homNewPayDate")).InnerText = txtPayDateValue
            rnode.AppendChild(xmlDoc.CreateElement("homNewPayRate")).InnerText = txtPayRateValue
            rnode.AppendChild(xmlDoc.CreateElement("homNewGrossPay")).InnerText = txtGrossPayValue

            'update the record in the table.            
            params = New Collection()
            params.Add(SetSQLParameterProperties("@dataXml",
                                                 DbType.Xml,
                                                 xmlDoc.OuterXml,
                                                 Nothing,
                                                 Nothing))

            bDidUpdate = DirectCast(ExecuteStoredProcedure("UltiPro",
                                    "Ashley.dbo.usp_ACAEquifaxHrUpdateMaintenanceRecords",
                                    StoredProcedureReturnType.Scalar,
                                    params), Boolean)

            Return bDidUpdate

        Catch ex As Exception
            Throw ex
        End Try

    End Function

    Public Shared Function ACAGetPreviousHoursByEndDate(hidGenNoValue As String,
                                                        txtPedValue As String) As PreviousInfoUpdateItem
        Dim params As Collection = Nothing
        Dim prevInfo As PreviousInfoUpdateItem = Nothing
        Try

            params = New Collection()

            params.Add(SetSQLParameterProperties("@GenNumber",
                                                 DbType.String,
                                                 hidGenNoValue,
                                                 Nothing,
                                                 Nothing))

            params.Add(SetSQLParameterProperties("@PeriodEndDate",
                                                 DbType.DateTime,
                                                 txtPedValue,
                                                 Nothing,
                                                 Nothing))

            Using tblPrevHours As DataTable = DirectCast(ExecuteStoredProcedure("UltiPro", _
                                                                                "Ashley.dbo.usp_ACAEquifaxHrMaintenanceGetPreviousInfoSent", _
                                                                                StoredProcedureReturnType.DataTable,
                                                                                params), DataTable)

                If tblPrevHours.Rows.Count = 1 Then
                    prevInfo = (From rec In tblPrevHours.AsEnumerable()
                                    Select New PreviousInfoUpdateItem With {
                                        .apyGrossPay = rec.Field(Of Decimal?)("apyGrossPay"),
                                        .apyHoursWorked = rec.Field(Of Decimal?)("apyHoursWorked"),
                                        .apyPayRate = rec.Field(Of Decimal?)("apyPayRate"),
                                        .apyPayDate = rec.Field(Of Date?)("apyPayDate")
                                         }).FirstOrDefault()
                End If

                Return prevInfo
            End Using

        Catch ex As Exception
            Throw ex
        End Try
    End Function

    ''' <summary>
    ''' Retrieves the Company Names for Mass Update Screen
    ''' </summary>
    ''' <param name="getOnlyUnMaintained"></param>
    ''' <returns></returns>
    ''' <remarks></remarks>
    Public Shared Function ACAGetHoursMaintenanceMassUpdateCompanies(getOnlyUnMaintained As Boolean) As DataTable
        Dim params As Collection = Nothing

        Try
            params = New Collection()

            params.Add(SetSQLParameterProperties("@p_GetOnlyUnMaintained",
                                                  DbType.Boolean,
                                                  getOnlyUnMaintained,
                                                  Nothing,
                                                  Nothing))

            Return DirectCast(ExecuteStoredProcedure("UltiPro", "Ashley.dbo.usp_ACAEquifaxHrGetMassUpdateCompanies",
                                                      StoredProcedureReturnType.DataTable,
                                                      params), DataTable)
        Catch ex As Exception
            Throw ex
        End Try
    End Function

    ''' <summary>
    ''' Retreives the ACA Maintenance Mass Update Data
    ''' </summary>
    ''' <param name="getOnlyUnMaintained"></param>
    ''' <param name="pageSize"></param>
    ''' <param name="pageIndex"></param>
    ''' <param name="sortBy"></param>
    ''' <param name="sortDirection"></param>
    ''' <param name="company"></param>
    ''' <param name="empNo"></param>
    ''' <returns></returns>
    ''' <remarks></remarks>
    Public Shared Function ACAEquifaxHrGetMassUpdateData(getOnlyUnMaintained As Boolean, pageSize As Integer, pageIndex As Integer, sortBy As String, sortDirection As String, company As String, empNo As String) As DataSet
        Dim params As Collection = Nothing
        Try
            params = New Collection()
            'Parameter added to hold the boolean value of maintained or unmaintained
            params.Add(SetSQLParameterProperties("@p_GetOnlyUnMaintained",
                                                  DbType.Boolean,
                                                  getOnlyUnMaintained,
                                                  Nothing,
                                                  Nothing))
            'Parameter added to hold the value of pagesize 
            params.Add(SetSQLParameterProperties("@p_PageSize",
                                                  DbType.Int32,
                                                  pageSize,
                                                  Nothing,
                                                  Nothing))
            'Parameter added to hold the value of page index 
            params.Add(SetSQLParameterProperties("@p_PageIndex",
                                                  DbType.Int32,
                                                  pageIndex,
                                                  Nothing,
                                                  Nothing))
            'Parameter added to hold the value of sort expression 
            params.Add(SetSQLParameterProperties("@p_SortBy",
                                                  DbType.String,
                                                  sortBy,
                                                  Nothing,
                                                  Nothing))
            'Parameter added to hold the value of sort direction 
            params.Add(SetSQLParameterProperties("@p_SortDirection",
                                                  DbType.String,
                                                  sortDirection,
                                                  Nothing,
                                                  Nothing))
            'Parameter added to hold the value of sort expression 
            params.Add(SetSQLParameterProperties("@p_Company",
                                                  DbType.String,
                                                  company,
                                                  Nothing,
                                                  Nothing))
            'Parameter added to hold the value of sort direction 
            params.Add(SetSQLParameterProperties("@p_EmpNo",
                                                  DbType.String,
                                                  empNo,
                                                  Nothing,
                                                  Nothing))
            Using tblACAHoursMaintenanceRecords As DataSet = DirectCast(ExecuteStoredProcedure("UltiPro", _
                                                                                                 "Ashley.dbo.usp_ACAEquifaxHrGetMassUpdateData", _
                                                                                                StoredProcedureReturnType.DataSet,
                                                                                                 params), DataSet)
                Return tblACAHoursMaintenanceRecords
            End Using
        Catch ex As Exception
            Throw ex
        End Try

    End Function

    ''' <summary>
    ''' Saves the Mass Update data in database
    ''' </summary>
    ''' <param name="dataXml"></param>
    ''' <returns></returns>
    ''' <remarks></remarks>
    Public Shared Function ACAEquifaxHrSaveMassUpdateData(dataXml As String) As Boolean
        Dim params As Collection = Nothing
        Dim bDidUpdate As Boolean = False

        Try
            'update the record in the table.            
            params = New Collection()
            params.Add(SetSQLParameterProperties("@dataXml",
                                                 DbType.Xml,
                                                 dataXml,
                                                 Nothing,
                                                 Nothing))

            bDidUpdate = DirectCast(ExecuteStoredProcedure("UltiPro",
                                    "Ashley.dbo.usp_ACAEquifaxHrSaveMassUpdateData",
                                    StoredProcedureReturnType.Scalar,
                                    params), Boolean)

            Return bDidUpdate

        Catch ex As Exception
            Throw ex
        End Try

    End Function

End Class

