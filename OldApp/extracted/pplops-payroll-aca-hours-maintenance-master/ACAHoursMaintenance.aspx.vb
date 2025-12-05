Imports AjaxControlToolkit
Imports System.Drawing
Imports System.Web.UI

Public Class _Default

    'So we can run local
#If DEBUG Then
    Inherits System.Web.UI.Page
#Else
        Inherits Ashley.Web.UI.BasePage
#End If

    Protected Sub Page_Load(ByVal sender As Object, ByVal e As System.EventArgs) Handles Me.Load
        Try
            'So we can run local
#If Not Debug Then
	           VerifyAppAuthorization("ACA_HRS_MAINT", True)
#End If

            ' added a check so the developer gets a message that they have compiled with DEBUG on.
#If DEBUG Then
            If debugMessage.InnerText.IndexOf("Application compiled with DEBUG on.") = -1 Then
                debugMessage.InnerText += "Application compiled with DEBUG on. Compile with RELEASE prior to moving to Stage/Production AshleyNet."
            End If
#Else
                debugMessage.InnerText = String.Empty
#End If

            If Not Me.IsPostBack Then
                'Put items in here that we don't want refreshed on every post back.
                Initialize()
            End If

            'Make the editable date fields readonly to force user to use date picker.
            For Each row As GridViewRow In grdHoursMaintenance.Rows
                Dim txtE As TextBox = DirectCast(row.FindControl("txtPeriodEndDate"), TextBox)
                Dim txtPayDate As TextBox = DirectCast(row.FindControl("txtPayDate"), TextBox)

                If txtE IsNot Nothing Then
                    txtE.Attributes.Add("readonly", "readonly")
                End If

                If txtPayDate IsNot Nothing Then
                    txtPayDate.Attributes.Add("readonly", "readonly")
                End If
            Next
        Catch ex As Exception
            divError2.InnerHtml += String.Format("<br />Target: {0}<br />Message: {1}<br />Stack: {2}", ex.TargetSite, ex.Message, ex.StackTrace)
        End Try
    End Sub

    Private Sub Initialize()
        Try
            periodStartEnd_BindDate()
            ' Check for new records
            If DataManager.ACAHoursHasUnmaintainedRecords(lblPeriodEndDt.Text) Then
                divGridContainer.Visible = False
                mdlShowRecords.Show()
                ' Set maintenance type to handle in pageing and sorting events - Version 1.5.0 
            Else
                HdnMaintenanceType.Value = "False"
                grdHoursMaintenance_BindData(False)
            End If
        Catch ex As Exception
            divError2.InnerHtml += String.Format("<br />Target: {0}<br />Message: {1}<br />Stack: {2}", ex.TargetSite, ex.Message, ex.StackTrace)
         End Try
    End Sub

    Private Sub periodStartEnd_BindDate()
        Try
            Dim pseLst As PayPeriodDates = DataManager.ACAGetHoursMaintenancePeriodStartEndDates()

            lblPeriodStartDt.Text = pseLst.periodStartDt.ToString("d")
            lblPeriodEndDt.Text = pseLst.periodEndDt.ToString("d")

        Catch ex As Exception
            Throw ex
        End Try
    End Sub

    Private Sub grdHoursMaintenance_BindData(getOnlyUnMaintained As Boolean)
        Try
            Dim currentPageNumber As Integer = CInt(HdnCurrentPage.Value)

            ' To cancel editing and enable the edit buttons. Disable save and cancel buttons. 
            If Not String.IsNullOrWhiteSpace(hidEdtRowIdx.Value) Then
                SetRowToEdit(hidEdtRowIdx.Value, False, True)
                hidEdtRowIdx.Value = String.Empty
            End If

            ' Retrieves data to bind the Hours Maintenance Grid along with pager and sorting
            Using grdHoursMaintenanceDS As DataSet = DataManager.ACAGetHoursMaintenanceRecords(getOnlyUnMaintained, CInt(PageSizeDpn.SelectedValue), currentPageNumber, HdnSortby.Value, HdnSortDirection.Value)
                ' Binds the Hours Maintenance Grid
                grdHoursMaintenance.DataSource = grdHoursMaintenanceDS.Tables(0)
                grdHoursMaintenance.DataBind()

                hdnPrevPageSizeDpnVal.Value = CStr(PageSizeDpn.SelectedIndex)

                ' To set back color while displaying all maintained and unmaintanined records
                If HdnBackColor.Value = "ShowAll" Then
                    SetUnMaintenancedRecordsBackColor(grdHoursMaintenance)
                End If

                ' To get total number of rows and pages from the result set
                Dim totalRows As Int32 = CInt(grdHoursMaintenanceDS.Tables(1).Rows(0)("TOTAL_ROWS"))
                Dim totalPages As Int32 = CInt(grdHoursMaintenanceDS.Tables(1).Rows(0)("TOTAL_PAGES"))
                ' To hide the pager, if Hours Maintenance Grid no records
                If totalRows = 0 Then
                    pager.Visible = False
                Else
                    ' To display the pager information
                    LblPagerInfo.InnerText = String.Concat("Displaying Rows:", grdHoursMaintenanceDS.Tables(1).Rows(0)("START_ROW").ToString(), " - ", grdHoursMaintenanceDS.Tables(1).Rows(0)("End_ROW").ToString(), "     (Total rows : ", totalRows, ")")
                    HdnTotalPages.Value = totalPages.ToString()
                    ' Enable or Disable pager buttons 
                    If totalPages = 1 Then
                        EnableDisableButtons("FIRSTPREV", False, "btns disabled")
                        EnableDisableButtons("NEXTLAST", False, "btns disabled")
                    ElseIf currentPageNumber = 1 Then
                        EnableDisableButtons("FIRSTPREV", False, "btns disabled")
                        If totalPages > 0 Then
                            EnableDisableButtons("NEXTLAST", True, "btns")
                        Else
                            EnableDisableButtons("NEXTLAST", False, "btns disabled")
                        End If
                    Else
                        EnableDisableButtons("FIRSTPREV", True, "btns")
                        If currentPageNumber = totalPages Then
                            EnableDisableButtons("NEXTLAST", False, "btns disabled")
                        Else
                            EnableDisableButtons("NEXTLAST", True, "btns")
                        End If
                    End If
                End If
            End Using
            ' Populates the Company details in the dropdown for Mass Maintenance - 1.6.0
            massUpdateDpn_BindCompanies(getOnlyUnMaintained)
        Catch ex As Exception
            Throw ex
        End Try

    End Sub

    Protected Sub btnShowNew_Click(sender As Object, e As EventArgs) Handles btnShowNew.Click

        Try
            divGridContainer.Visible = True
            ' Set maintenance type to handle in pageing and sorting events - Version 1.5.0 
            HdnMaintenanceType.Value = "True"
            Me.grdHoursMaintenance_BindData(True)

            pnlGridContainer.Update()
        Catch ex As Exception
            divError2.InnerHtml += String.Format("<br />Target: {0}<br />Message: {1}<br />Stack: {2}", ex.TargetSite, ex.Message, ex.StackTrace)
            pnlGridContainer.Update()
        End Try
    End Sub

    Protected Sub btnShowAll_Click(sender As Object, e As EventArgs) Handles btnShowAll.Click
        'Show all Records and highlight the ones that have not been maintainenced.
        Try
            divGridContainer.Visible = True
            HdnBackColor.Value = "ShowAll"
            ' Set maintenance type to handle in pageing and sorting events - Version 1.5.0 
            HdnMaintenanceType.Value = "False"
            Me.grdHoursMaintenance_BindData(False)

            pnlGridContainer.Update()
        Catch ex As Exception
            divError2.InnerHtml += String.Format("<br />Target: {0}<br />Message: {1}<br />Stack: {2}", ex.TargetSite, ex.Message, ex.StackTrace)
            pnlGridContainer.Update()
        End Try

    End Sub

    Protected Sub SetUnMaintenancedRecordsBackColor(grdView As GridView)
        Try
            If grdView IsNot Nothing Then
                For Each row As GridViewRow In grdView.Rows
                    Dim rbl As RadioButtonList = DirectCast(row.FindControl("rblEditInclExcl"), RadioButtonList)

                    If Not rbl.SelectedIndex = -1 Then
                        Continue For
                    End If

                    row.BorderColor = Drawing.Color.Black
                    row.BorderStyle = BorderStyle.Solid
                    row.BorderWidth = 2

                    Dim colorConv As WebColorConverter = New WebColorConverter()
                    row.BackColor = CType(colorConv.ConvertFromString("#FFA971"), Color) 'Ashley highlight color  #FF6600
                Next
            End If
        Catch ex As Exception
            Throw ex
        End Try

    End Sub

    Protected Sub lnkEditRow_Click(sender As Object, e As EventArgs)
        Try
            Dim lnkBtn As LinkButton = DirectCast(sender, LinkButton)
            Dim idParts As String() = lnkBtn.ClientID.Split(CChar("_"))

            Me.SetRowToEdit(idParts(idParts.Length - 1), True, False)

            HdnIsRowEdited.Value = "1"
        Catch ex As Exception
            divError2.InnerHtml += String.Format("<br />Target: {0}<br />Message: {1}<br />Stack: {2}", ex.TargetSite, ex.Message, ex.StackTrace)
        End Try
    End Sub

    Protected Sub lnkSaveRow_Click(sender As Object, e As EventArgs)
        Try

            Dim grdRow As GridViewRow = DirectCast((DirectCast(sender, LinkButton).NamingContainer), GridViewRow)
            Dim rbl As RadioButtonList = DirectCast(grdRow.FindControl("rblEditInclExcl"), RadioButtonList)
            Dim lblOPed As Label = DirectCast(grdRow.FindControl("lblOrigPeriodEndDate"), Label)
            Dim lblEmplStatus As Label = DirectCast(grdRow.FindControl("lblEmplStatus"), Label) ' <-- Label which defines the Employee Status - Version 1.4.0

            ' Below line is commented, because the column has been removed from the grid - Version 1.3.0
            'Dim lblUpd As Label = DirectCast(grdRow.FindControl("lblUpdated"), Label)

            Dim txtPed As TextBox = DirectCast(grdRow.FindControl("txtPeriodEndDate"), TextBox)
            Dim txtHr As TextBox = DirectCast(grdRow.FindControl("txtHours"), TextBox)
            Dim genNumber As String = DirectCast(grdRow.FindControl("hidGenNo"), HiddenField).Value
            Dim insertRunId As String = DirectCast(grdRow.FindControl("hidInsertRunId"), HiddenField).Value

            ' new fields
            Dim txtPayDate As TextBox = DirectCast(grdRow.FindControl("txtPayDate"), TextBox)
            Dim txtPayRate As TextBox = DirectCast(grdRow.FindControl("txtPayRate"), TextBox)
            Dim txtGrossPay As TextBox = DirectCast(grdRow.FindControl("txtGrossPay"), TextBox)

            Dim includeOrExclude As String = rbl.SelectedValue
            Dim origPerEndDate As String = lblOPed.Text

            'Excluded records that may have been edited need to have the "New" fields cleared.
            Dim newPerStartDate As String = Nothing
            Dim newPerEndDate As String = CStr(IIf(includeOrExclude = "I", txtPed.Text, Nothing))
            Dim newHours As String = CStr(If(lblEmplStatus.Text = "T", "0.00", IIf(includeOrExclude = "I", txtHr.Text, Nothing))) ' <-- When Employee Status is "T"-Terminated then hours should be zero - Version 1.4.0

            Dim newPayDate As String = CStr(IIf(includeOrExclude = "I", txtPayDate.Text, Nothing))
            Dim newPayRate As String = CStr(IIf(includeOrExclude = "I", txtPayRate.Text, Nothing))
            Dim newGrossPay As String = CStr(IIf(includeOrExclude = "I", txtGrossPay.Text, Nothing))

            ' Need to set the New Period Start Date to the previous Sunday If the the row has not been excluded 
            If includeOrExclude = "I" Then
                newPerStartDate = Date.Parse(newPerEndDate).AddDays(-6).ToString("d")
            End If

            ' attempt to update the record that is being saved
            If DataManager.ACAUpdateHoursMaintenanceRecords(includeOrExclude,
                                                            origPerEndDate,
                                                            newPerStartDate,
                                                            newPerEndDate,
                                                            newHours,
                                                            newPayDate,
                                                            newPayRate,
                                                            newGrossPay,
                                                            genNumber,
                                                            insertRunId) Then
                Me.SetRowToEdit(hidEdtRowIdx.Value, False, False)
                grdHoursMaintenance_BindData(CBool(HdnMaintenanceType.Value))
                'Below line is commented, because the column has been removed from the grid - Version 1.3.0
                'lblUpd.Text = "Yes"

            Else 'Show message if the record was already sent for this run.
                mdlRecordsSent.Show()
            End If
            HdnIsRowEdited.Value = "0"
        Catch ex As Exception
            divError2.InnerHtml += String.Format("<br />Target: {0}<br />Message: {1}<br />Stack: {2}", ex.TargetSite, ex.Message, ex.StackTrace)
        End Try
    End Sub

    Protected Sub lnkCancelRow_Click(sender As Object, e As EventArgs)
        Try
            Me.SetRowToEdit(hidEdtRowIdx.Value, False, True)
            HdnIsRowEdited.Value = "0"
        Catch ex As Exception
            divError2.InnerHtml += String.Format("<br />Target: {0}<br />Message: {1}<br />Stack: {2}", ex.TargetSite, ex.Message, ex.StackTrace)
        End Try
    End Sub

    Private Sub SetRowToEdit(grdCtrlIdx As String, bEditMode As Boolean, bCancelled As Boolean)
        Try
            ' Set row index
            hidEdtRowIdx.Value = grdCtrlIdx

            Dim row As GridViewRow = grdHoursMaintenance.Rows(CInt(grdCtrlIdx))

            Dim rbl As RadioButtonList = DirectCast(row.FindControl("rblEditInclExcl"), RadioButtonList)
            Dim txtE As TextBox = DirectCast(row.FindControl("txtPeriodEndDate"), TextBox)
            Dim txtH As TextBox = DirectCast(row.FindControl("txtHours"), TextBox)

            Dim txtPayDate As TextBox = DirectCast(row.FindControl("txtPayDate"), TextBox)
            Dim txtPayRate As TextBox = DirectCast(row.FindControl("txtPayRate"), TextBox)
            Dim txtGrossPay As TextBox = DirectCast(row.FindControl("txtGrossPay"), TextBox)

            Dim lnkSave As LinkButton = DirectCast(row.FindControl("lnkSaveRow"), LinkButton)
            Dim lnkCancel As LinkButton = DirectCast(row.FindControl("lnkCancelRow"), LinkButton)
            'Dim lblPipe As Label = DirectCast(row.FindControl("lblPipe"), Label)

            Dim lblPrevHours As Label = DirectCast(row.FindControl("lblPrevHours"), Label)
            Dim lblPrevPayDate As Label = DirectCast(row.FindControl("lblPrevPayDate"), Label)
            Dim lblPrevGrossPay As Label = DirectCast(row.FindControl("lblPrevGrossPay"), Label)
            Dim lblEmplStatus As Label = DirectCast(row.FindControl("lblEmplStatus"), Label) ' <-- Label which defines the Employee Status - Version 1.4.0
            'Dim colorConv As WebColorConverter = New WebColorConverter()

            'Store original values from before the edit
            If bEditMode Then
                hidPrevValInclExcl.Value = rbl.SelectedIndex.ToString()
                hidPrevValPeriodEndDate.Value = txtE.Text
                hidPrevValHours.Value = txtH.Text

                hidPrevValPayDate.Value = txtPayDate.Text
                hidPrevValPayRate.Value = txtPayRate.Text
                hidPrevValGrossPay.Value = txtGrossPay.Text

                hidPrevValPrevHours.Value = lblPrevHours.Text
                hidPrevValPrevPayDate.Value = lblPrevPayDate.Text
                hidPrevValPrevGrossPay.Value = lblPrevGrossPay.Text

                hidPrevRowBackColor.Value = ColorTranslator.ToHtml(row.BackColor) ' Store row current color
                row.BackColor = ColorTranslator.FromHtml("#ffa64d") ' Set new color of edit row
            Else
                row.BackColor = ColorTranslator.FromHtml(hidPrevRowBackColor.Value) ' Restore row's original color
            End If

            ' Canceled, so display original values again that were stored before the edit
            If bCancelled Then
                rbl.SelectedIndex = CInt(hidPrevValInclExcl.Value)
                txtE.Text = hidPrevValPeriodEndDate.Value
                txtH.Text = hidPrevValHours.Value

                txtPayDate.Text = hidPrevValPayDate.Value
                txtPayRate.Text = hidPrevValPayRate.Value
                txtGrossPay.Text = hidPrevValGrossPay.Value

                lblPrevHours.Text = hidPrevValPrevHours.Value
                lblPrevPayDate.Text = hidPrevValPrevPayDate.Value
                lblPrevGrossPay.Text = hidPrevValPrevGrossPay.Value
            End If

            'set edit fields enabled/disabled 
            rbl.Enabled = bEditMode
            txtE.Enabled = bEditMode
            txtH.Enabled = If(lblEmplStatus.Text = "T", False, bEditMode) ' <-- When Employee Status is "T"-Terminated then hours should be zero and disable editing in hours column - Version 1.4.0

            txtPayDate.Enabled = bEditMode
            txtPayRate.Enabled = bEditMode
            txtGrossPay.Enabled = bEditMode

            'Need to hide/Show edit lnks
            grdHoursMaintenance.Columns(0).Visible = Not bEditMode
            lnkSave.Visible = bEditMode
            'lblPipe.Visible = bEditMode
            lnkCancel.Visible = bEditMode

            'Set edit field styles
            rbl.BorderWidth = CType(IIf(rbl.Enabled, 1, 0), Integer)
            rbl.BorderStyle = CType(IIf(rbl.Enabled, BorderStyle.Solid, BorderStyle.None), BorderStyle)
            txtE.BorderStyle = CType(IIf(txtE.Enabled, BorderStyle.Solid, BorderStyle.None), BorderStyle)
            txtH.BorderStyle = CType(If(lblEmplStatus.Text = "T", BorderStyle.None, IIf(txtH.Enabled, BorderStyle.Solid, BorderStyle.None)), BorderStyle) ' <-- When Employee Status is "T"-Terminated then hours should be zero and disable editing in hours column - Version 1.4.0

            txtPayDate.BorderStyle = CType(IIf(txtPayDate.Enabled, BorderStyle.Solid, BorderStyle.None), BorderStyle)
            txtPayRate.BorderStyle = CType(IIf(txtPayRate.Enabled, BorderStyle.Solid, BorderStyle.None), BorderStyle)
            txtGrossPay.BorderStyle = CType(IIf(txtGrossPay.Enabled, BorderStyle.Solid, BorderStyle.None), BorderStyle)

            rbl.BackColor = CType(IIf(rbl.Enabled, Drawing.Color.LightBlue, Drawing.Color.Transparent), Drawing.Color)
            txtE.BackColor = CType(IIf(txtE.Enabled, Drawing.Color.LightBlue, Drawing.Color.Transparent), Drawing.Color)
            txtH.BackColor = CType(If(lblEmplStatus.Text = "T", Drawing.Color.Transparent, IIf(txtH.Enabled, Drawing.Color.LightBlue, Drawing.Color.Transparent)), Drawing.Color) ' <-- When Employee Status is "T"-Terminated then hours should be zero and disable editing in hours column - Version 1.4.0

            txtPayDate.BackColor = CType(IIf(txtPayDate.Enabled, Drawing.Color.LightBlue, Drawing.Color.Transparent), Drawing.Color)
            txtPayRate.BackColor = CType(IIf(txtPayRate.Enabled, Drawing.Color.LightBlue, Drawing.Color.Transparent), Drawing.Color)
            txtGrossPay.BackColor = CType(IIf(txtGrossPay.Enabled, Drawing.Color.LightBlue, Drawing.Color.Transparent), Drawing.Color)

            ' If the user re-edits a row then we need to set the appropiate fields to edit mode
            If bEditMode And rbl.SelectedValue = "E" Then
                Me.SetRowToEditInclExcl(row, False)
            End If
            massUpdateDpn_BindCompanies(CBool(HdnMaintenanceType.Value))
        Catch ex As Exception
            Throw ex
        End Try
    End Sub

    Protected Sub rblEditInclExcl_SelectedIndexChanged(sender As Object, e As EventArgs)
        Try
            Dim rbl As RadioButtonList = DirectCast(sender, RadioButtonList)
            Dim row As GridViewRow = DirectCast(rbl.NamingContainer, GridViewRow)

            Me.SetRowToEditInclExcl(row, (rbl.SelectedValue = "I"))
            massUpdateDpn_BindCompanies(CBool(HdnMaintenanceType.Value))

        Catch ex As Exception
            divError2.InnerHtml += String.Format("<br />Target: {0}<br />Message: {1}<br />Stack: {2}", ex.TargetSite, ex.Message, ex.StackTrace)
        End Try

    End Sub

    Private Sub SetRowToEditInclExcl(row As GridViewRow, bEditMode As Boolean)
        Try
            'If row rb incl/excl set to exclude don't allow any other edits
            Dim rbl As RadioButtonList = DirectCast(row.FindControl("rblEditInclExcl"), RadioButtonList)
            Dim txtE As TextBox = DirectCast(row.FindControl("txtPeriodEndDate"), TextBox)
            Dim txtH As TextBox = DirectCast(row.FindControl("txtHours"), TextBox)
            Dim lblEmplStatus As Label = DirectCast(row.FindControl("lblEmplStatus"), Label) ' <-- Label which defines the Employee Status - Version 1.4.0

            Dim txtPayDate As TextBox = DirectCast(row.FindControl("txtPayDate"), TextBox)
            Dim txtPayRate As TextBox = DirectCast(row.FindControl("txtPayRate"), TextBox)
            Dim txtGrossPay As TextBox = DirectCast(row.FindControl("txtGrossPay"), TextBox)

            Dim lnkSave As LinkButton = DirectCast(row.FindControl("lnkSaveRow"), LinkButton)
            Dim lnkCancel As LinkButton = DirectCast(row.FindControl("lnkCancelRow"), LinkButton)
            'Dim lblPipe As Label = DirectCast(row.FindControl("lblPipe"), Label)

            rbl.Enabled = True
            txtE.Enabled = bEditMode
            txtH.Enabled = If(lblEmplStatus.Text = "T", False, bEditMode) ' <-- When Employee Status is "T"-Terminated then hours should be zero and disable editing in hours column - Version 1.4.0

            txtPayDate.Enabled = bEditMode
            txtPayRate.Enabled = bEditMode
            txtGrossPay.Enabled = bEditMode

            lnkSave.Visible = True
            'lblPipe.Visible = True
            lnkCancel.Visible = True

            rbl.BorderWidth = CType(IIf(rbl.Enabled, 1, 0), Integer)
            rbl.BorderStyle = CType(IIf(rbl.Enabled, BorderStyle.Solid, BorderStyle.None), BorderStyle)
            txtE.BorderStyle = CType(IIf(txtE.Enabled, BorderStyle.Solid, BorderStyle.None), BorderStyle)
            txtH.BorderStyle = CType(If(lblEmplStatus.Text = "T", BorderStyle.None, IIf(txtH.Enabled, BorderStyle.Solid, BorderStyle.None)), BorderStyle) ' <-- When Employee Status is "T"-Terminated then hours should be zero and disable editing in hours column - Version 1.4.0

            txtPayDate.BorderStyle = CType(IIf(txtPayDate.Enabled, BorderStyle.Solid, BorderStyle.None), BorderStyle)
            txtPayRate.BorderStyle = CType(IIf(txtPayRate.Enabled, BorderStyle.Solid, BorderStyle.None), BorderStyle)
            txtGrossPay.BorderStyle = CType(IIf(txtGrossPay.Enabled, BorderStyle.Solid, BorderStyle.None), BorderStyle)

            rbl.BackColor = CType(IIf(rbl.Enabled, Drawing.Color.LightBlue, Drawing.Color.Transparent), Drawing.Color)
            txtE.BackColor = CType(IIf(txtE.Enabled, Drawing.Color.LightBlue, Drawing.Color.Transparent), Drawing.Color)
            txtH.BackColor = CType(If(lblEmplStatus.Text = "T", Drawing.Color.Transparent, IIf(txtH.Enabled, Drawing.Color.LightBlue, Drawing.Color.Transparent)), Drawing.Color) ' <-- When Employee Status is "T"-Terminated then hours should be zero and disable editing in hours column - Version 1.4.0

            txtPayDate.BackColor = CType(IIf(txtPayDate.Enabled, Drawing.Color.LightBlue, Drawing.Color.Transparent), Drawing.Color)
            txtPayRate.BackColor = CType(IIf(txtPayRate.Enabled, Drawing.Color.LightBlue, Drawing.Color.Transparent), Drawing.Color)
            txtGrossPay.BackColor = CType(IIf(txtGrossPay.Enabled, Drawing.Color.LightBlue, Drawing.Color.Transparent), Drawing.Color)
            hdnPageSizeDpnEveFire.Value = "0"
        Catch ex As Exception
            Throw ex
            'divError2.InnerHtml += String.Format("<br />Target: {0}<br />Message: {1}<br />Stack: {2}", ex.TargetSite, ex.Message, ex.StackTrace)
        End Try
    End Sub

    Protected Sub txtPeriodEndDate_TextChanged(sender As Object, e As EventArgs)
        Try
            ' reset the rows colors after edit in date field.
            Dim tb As TextBox = DirectCast(sender, TextBox)
            Dim grdRow As GridViewRow = DirectCast(tb.NamingContainer, GridViewRow)

            Dim hidGenNo As HiddenField = DirectCast(grdRow.FindControl("hidGenNo"), HiddenField)
            Dim txtPed As TextBox = DirectCast(grdRow.FindControl("txtPeriodEndDate"), TextBox)

            Dim lblPrevHrs As Label = DirectCast(grdRow.FindControl("lblPrevHours"), Label)
            Dim lblPrevPayDate As Label = DirectCast(grdRow.FindControl("lblPrevPayDate"), Label)
            Dim lblPrevGrossPay As Label = DirectCast(grdRow.FindControl("lblPrevGrossPay"), Label)
            Dim lblEmplStatus As Label = DirectCast(grdRow.FindControl("lblEmplStatus"), Label) ' <-- Label which defines the Employee Status - Version 1.4.0

            Dim txtHours As TextBox = DirectCast(grdRow.FindControl("txtHours"), TextBox)
            Dim txtGrossPay As TextBox = DirectCast(grdRow.FindControl("txtGrossPay"), TextBox)

            'Dim maintRecHours As Decimal = CDec(grdRow.Cells(13).Text) ' Hours = col index 13
            'Dim maintRecGross As Decimal = CDec(grdRow.Cells(9).Text) ' Gross = col index 9

            Dim maintRecHours As Decimal = CDec(DirectCast(grdRow.FindControl("lblOrigHours"), Label).Text) ' Hours = col index 8
            Dim maintRecGross As Decimal = CDec(DirectCast(grdRow.FindControl("lblHomGrossPay"), Label).Text) ' Gross = col index 17

            tb.BackColor = Drawing.Color.LightBlue
            txtHours.BackColor = CType(If(lblEmplStatus.Text = "T", Drawing.Color.Transparent, IIf(txtHours.Enabled, Drawing.Color.LightBlue, Drawing.Color.Transparent)), Drawing.Color) ' <-- When Employee Status is "T"-Terminated then hours should be zero and disable editing in hours column - Version 1.4.0

            Dim dt As Date = Date.Parse(tb.Text)

            If Not dt.DayOfWeek = DayOfWeek.Saturday Then
                tb.BackColor = Drawing.Color.Yellow
                tb.Focus()
                Return
            End If

            Dim prevInfo As PreviousInfoUpdateItem = DataManager.ACAGetPreviousHoursByEndDate(hidGenNo.Value, txtPed.Text)
            If prevInfo IsNot Nothing Then
                lblPrevHrs.Text = String.Format("{0:0.00}", prevInfo.apyHoursWorked)
                lblPrevPayDate.Text = String.Format("{0:MM/dd/yyyy}", prevInfo.apyPayDate)
                lblPrevGrossPay.Text = String.Format("{0:0.00}", prevInfo.apyGrossPay)

                If CBool(DirectCast(grdRow.FindControl("lblSumPrevSentHoursAndGrossWithCurrent"), Label).Text) Then
                    txtHours.Text = If(lblEmplStatus.Text = "T", "0.00", String.Format("{0:0.00}", maintRecHours + prevInfo.apyHoursWorked)) ' <-- When Employee Status is "T"-Terminated then hours should be zero - Version 1.4.0
                    txtGrossPay.Text = String.Format("{0:0.00}", maintRecGross + prevInfo.apyGrossPay)
                End If
            Else
                ' Clear the previous sent data if nothing found for new period end date
                lblPrevHrs.Text = String.Empty
                lblPrevPayDate.Text = String.Empty
                lblPrevGrossPay.Text = String.Empty

                ' Set the hours and gross amounts back to the original amounts before the edit
                txtHours.Text = If(lblEmplStatus.Text = "T", "0.00", maintRecHours.ToString()) ' <-- When Employee Status is "T"-Terminated then hours should be zero - Version 1.4.0
                txtGrossPay.Text = maintRecGross.ToString()
            End If

        Catch ex As Exception
            divError2.InnerHtml += String.Format("<br />Target: {0}<br />Message: {1}<br />Stack: {2}", ex.TargetSite, ex.Message, ex.StackTrace)
        End Try

    End Sub

    Protected Sub btnClose_Click(sender As Object, e As EventArgs) Handles btnClose.Click
        grdHoursMaintenance.EmptyDataText = "All Records have been sent. No more are available for updating."
        Initialize()
        pnlGridContainer.Update()
    End Sub

    ' Below methods are included to handle Pagination and Sorting - Version 1.3.0

    ''' <summary>
    ''' To sort the Hours Maintenance grid accordingly on click of the grid column headers
    ''' </summary>
    ''' <param name="sender"></param>
    ''' <param name="e"></param>
    ''' <remarks></remarks>
    Protected Sub GridHoursMaintenance_Sorting(ByVal sender As Object, ByVal e As GridViewSortEventArgs)
        Try
            If e IsNot Nothing Then
                Dim sortExpression = e.SortExpression.ToString()

                If (sortExpression <> HdnSortby.Value.Trim()) Then
                    HdnSortDirection.Value = "DESC"
                End If
                Select Case HdnSortDirection.Value.ToUpper()
                    Case "DESC"
                        HdnSortDirection.Value = "ASC"
                    Case Else
                        HdnSortDirection.Value = "DESC"
                End Select

                HdnSortby.Value = sortExpression
                ' Use maintenance type hidden value for binding the grid - Version 1.5.0 
                grdHoursMaintenance_BindData(CBool(HdnMaintenanceType.Value))
            End If
        Catch ex As Exception
            divError2.InnerHtml += String.Format("<br />Target: {0}<br />Message: {1}<br />Stack: {2}", ex.TargetSite, ex.Message, ex.StackTrace)
        End Try
    End Sub

    ''' <summary>
    ''' To load data to the Hours Maintenance Grid on click of pager buttons
    ''' </summary>
    ''' <param name="sender"></param>
    ''' <param name="e"></param>
    ''' <remarks></remarks>
    Protected Sub GrdHoursMaintenance_PageIndexChange(ByVal sender As Object, ByVal e As CommandEventArgs)
        Try
            If e IsNot Nothing Then
                Dim pageNumber = CInt(HdnCurrentPage.Value)
                Dim lastPage = CInt(HdnTotalPages.Value)
                grdHoursMaintenance.PageIndex = pageNumber
                Select Case e.CommandName
                    Case "Previous"
                        pageNumber = CInt(IIf(pageNumber = 1, 1, pageNumber - 1))
                        Exit Select
                    Case "Next"
                        pageNumber = CInt(IIf(pageNumber = lastPage, lastPage, pageNumber + 1))
                        Exit Select
                    Case "First"
                        pageNumber = 1
                        Exit Select
                    Case "Last"
                        pageNumber = lastPage
                        Exit Select
                End Select
                HdnCurrentPage.Value = pageNumber.ToString()
                ' Use maintenance type hidden value for binding the grid - Version 1.5.0 
                grdHoursMaintenance_BindData(CBool(HdnMaintenanceType.Value))
            End If
        Catch ex As Exception
            divError2.InnerHtml += String.Format("<br />Target: {0}<br />Message: {1}<br />Stack: {2}", ex.TargetSite, ex.Message, ex.StackTrace)
        End Try
    End Sub

    ''' <summary>
    ''' To load data to the Hours Maintenance Grid according to the selected page size
    ''' </summary>
    ''' <param name="sender"></param>
    ''' <param name="e"></param>
    ''' <remarks></remarks>
    Protected Sub PageSizeDpn_SelectedIndexChanged(ByVal sender As Object, ByVal e As EventArgs)
        Try
            HdnCurrentPage.Value = "1"
            If Not hdnPageSizeDpnEveFire.Value.Equals("0") Then
                ' Use maintenance type hidden value for binding the grid - Version 1.5.0 
                grdHoursMaintenance_BindData(CBool(HdnMaintenanceType.Value))
            Else
                'PageSizeDpn.SelectedIndex = CInt(hdnPrevPageSizeDpnVal.Value)
            End If
        Catch ex As Exception
            divError2.InnerHtml += String.Format("<br />Target: {0}<br />Message: {1}<br />Stack: {2}", ex.TargetSite, ex.Message, ex.StackTrace)
        End Try
    End Sub

    ''' <summary>
    ''' To enable or disable pager buttons according to the page number
    ''' </summary>
    ''' <param name="buttons"></param>
    ''' <param name="enable"></param>
    ''' <param name="cssClass"></param>
    ''' <remarks></remarks>
    Protected Sub EnableDisableButtons(buttons As String, enable As Boolean, cssClass As String)
        Try
            If (buttons = "FIRSTPREV") Then
                ImgFirstBtn.Enabled = enable
                ImgFirstBtn.CssClass = cssClass
                ImgPrevBtn.Enabled = enable
                ImgPrevBtn.CssClass = cssClass
            Else
                ImgNextBtn.Enabled = enable
                ImgNextBtn.CssClass = cssClass
                ImgLastBtn.Enabled = enable
                ImgLastBtn.CssClass = cssClass
            End If
        Catch ex As Exception
            divError2.InnerHtml += String.Format("<br />Target: {0}<br />Message: {1}<br />Stack: {2}", ex.TargetSite, ex.Message, ex.StackTrace)
        End Try
    End Sub
    ' Version 1.3.0 - Ends

    ''' <summary>
    ''' Modifcations for Sending 0 Hours for Terminated Employees and highlight the row - Version 1.4.0
    ''' </summary>
    ''' <param name="sender"></param>
    ''' <param name="e"></param>
    ''' <remarks></remarks>
    Protected Sub GridHoursMaintenance_RowDataBound(sender As Object, e As GridViewRowEventArgs)
        Try
            If e IsNot Nothing Then
                If e.Row.RowType = DataControlRowType.DataRow Then
                    Dim emplStatus = CStr(DirectCast(e.Row.FindControl("lblEmplStatus"), Label).Text)
                    If emplStatus.ToUpper() = "T" Then
                        e.Row.CssClass = "terminatedemployees"
                    End If
                End If
            End If
        Catch ex As Exception
            divError2.InnerHtml += String.Format("<br />Target: {0}<br />Message: {1}<br />Stack: {2}", ex.TargetSite, ex.Message, ex.StackTrace)
        End Try
    End Sub

    ''' <summary>
    ''' Massupdate popup submit button click - Navigates to the Mass Maintenance Screen with preserved control values - 1.6.0
    ''' </summary>
    ''' <param name="sender"></param>
    ''' <param name="e"></param>
    ''' <remarks></remarks>
    Protected Sub MassUpdateSubmitBtn_Click(sender As Object, e As EventArgs) Handles btnMassUpdSubmit.Click
        Server.Transfer("~/ACAMassMaintenance.aspx", True)
    End Sub

    ''' <summary>
    ''' Binds the company details in dropdown - MassUpdate popup - 1.6.0
    ''' </summary>
    ''' <param name="getOnlyUnMaintained"></param>
    ''' <remarks></remarks>
    Private Sub massUpdateDpn_BindCompanies(getOnlyUnMaintained As Boolean)
        Try
            dpnMassUpdCompany.DataSource = DataManager.ACAGetHoursMaintenanceMassUpdateCompanies(getOnlyUnMaintained)
            dpnMassUpdCompany.DataBind()
        Catch ex As Exception
            Throw ex
        End Try
    End Sub

    ''' <summary>
    ''' Save Button Click Event - Saves the Updated data in database - On Paging Events - 1.7.0
    ''' </summary>
    ''' <param name="sender"></param>
    ''' <param name="e"></param>
    ''' <remarks></remarks>
    Protected Sub saveUpdateACAData_OnClick(sender As Object, e As EventArgs)
        Dim dataXml As String = String.Empty
        'Create a new DataTable.
        Using dtEmployees As New DataTable("Employee")

            dtEmployees.Columns.Add("homGenNumber")
            dtEmployees.Columns.Add("homInsertRunID")
            dtEmployees.Columns.Add("homPeriodEndDate")
            dtEmployees.Columns.Add("homIncludeExclude")
            dtEmployees.Columns.Add("homNewPeriodStartDate")
            dtEmployees.Columns.Add("homNewPeriodEndDate")
            dtEmployees.Columns.Add("homNewHours")
            dtEmployees.Columns.Add("homNewPayDate")
            dtEmployees.Columns.Add("homNewPayRate")
            dtEmployees.Columns.Add("homNewGrossPay")

            Dim rowIndex As Int32 = 0

            'Loop through the GridView and copy rows.
            For Each row As GridViewRow In grdHoursMaintenance.Rows
                Dim chkBox As CheckBox = DirectCast(row.FindControl("chkbxRwEdited"), CheckBox)

                If (chkBox.Checked) Then
                    Dim lblEmplStatus As Label = DirectCast(row.FindControl("lblEmplStatus"), Label)

                    Dim rbl As RadioButtonList = DirectCast(row.FindControl("rblEditInclExcl"), RadioButtonList)
                    Dim lblOPed As Label = DirectCast(row.FindControl("lblOrigPeriodEndDate"), Label)
                    Dim txtPed As TextBox = DirectCast(row.FindControl("txtPeriodEndDate"), TextBox)
                    Dim txtHr As TextBox = DirectCast(row.FindControl("txtHours"), TextBox)
                    Dim genNumber As String = DirectCast(row.FindControl("hidGenNo"), HiddenField).Value
                    Dim insertRunId As String = DirectCast(row.FindControl("hidInsertRunId"), HiddenField).Value

                    ' new fields
                    Dim txtPayDate As TextBox = DirectCast(row.FindControl("txtPayDate"), TextBox)
                    Dim txtPayRate As TextBox = DirectCast(row.FindControl("txtPayRate"), TextBox)
                    Dim txtGrossPay As TextBox = DirectCast(row.FindControl("txtGrossPay"), TextBox)

                    Dim includeOrExclude As String = rbl.SelectedValue
                    Dim origPerEndDate As String = lblOPed.Text

                    'Excluded records that may have been edited need to have the "New" fields cleared.
                    Dim newPerStartDate As String = Nothing
                    Dim newPerEndDate As String = CStr(IIf(includeOrExclude = "I", txtPed.Text, Nothing))
                    Dim newHours As String = CStr(If(lblEmplStatus.Text = "T", "0.00", IIf(includeOrExclude = "I", txtHr.Text, Nothing)))

                    Dim newPayDate As String = CStr(IIf(includeOrExclude = "I", txtPayDate.Text, Nothing))
                    Dim newPayRate As String = CStr(IIf(includeOrExclude = "I", txtPayRate.Text, Nothing))
                    Dim newGrossPay As String = CStr(IIf(includeOrExclude = "I", txtGrossPay.Text, Nothing))

                    ' Need to set the New Period Start Date to the previous Sunday If the the row has not been excluded 
                    If includeOrExclude = "I" Then
                        newPerStartDate = Date.Parse(newPerEndDate).AddDays(-6).ToString("d")
                    End If

                    dtEmployees.Rows.Add()
                    dtEmployees.Rows(rowIndex)("homGenNumber") = genNumber
                    dtEmployees.Rows(rowIndex)("homInsertRunID") = insertRunId
                    dtEmployees.Rows(rowIndex)("homPeriodEndDate") = origPerEndDate
                    dtEmployees.Rows(rowIndex)("homIncludeExclude") = includeOrExclude
                    dtEmployees.Rows(rowIndex)("homNewPeriodStartDate") = newPerStartDate
                    dtEmployees.Rows(rowIndex)("homNewPeriodEndDate") = newPerEndDate
                    dtEmployees.Rows(rowIndex)("homNewHours") = newHours
                    dtEmployees.Rows(rowIndex)("homNewPayDate") = newPayDate
                    dtEmployees.Rows(rowIndex)("homNewPayRate") = newPayRate
                    dtEmployees.Rows(rowIndex)("homNewGrossPay") = newGrossPay
                    rowIndex += 1
                End If
            Next
            Using writer As New System.IO.StringWriter
                dtEmployees.WriteXml(writer, True)
                dataXml = writer.ToString()
            End Using

            ' attempt to update the record that is being saved
            If DataManager.ACAEquifaxHrSaveMassUpdateData(dataXml) Then
                hdnPageSizeDpnEveFire.Value = String.Empty
                grdHoursMaintenance_BindData(CBool(HdnMaintenanceType.Value))
            Else 'Show message if the record was already sent for this run.
                mdlRecordsSent.Show()
            End If
        End Using
    End Sub
End Class