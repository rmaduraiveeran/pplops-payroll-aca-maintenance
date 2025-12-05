<%@ Page Language="vb" AutoEventWireup="false" CodeBehind="ACAHoursMaintenance.aspx.vb" Inherits="ACAHoursMaintenance._Default" EnableEventValidation="false" %>

<%@ Import Namespace="ACAHoursMaintenance" %>

<%@ Register Assembly="Ashley.Web.Templates" Namespace="Ashley.Web.Templates" TagPrefix="awt" %>
<%@ Register Assembly="AjaxControlToolkit" Namespace="AjaxControlToolkit" TagPrefix="actk" %>
<!DOCTYPE html>

<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title>ACA Maintenance</title>
    <script src="./Scripts/jquery-1.12.4.min.js"></script>
    <script src="./Scripts/jquery-ui-1.12.1.min.js"></script>
    <script src="./Scripts/validation.js" type="text/javascript"></script>
    <script src="./Scripts/MassUpdate.js"></script>
    <link href="./Css/jquery-ui.min.css" rel="stylesheet" />
    <link href="./Css/MassUpdate.css" rel="stylesheet" />
    <style type="text/css">
        .ModalPopupBG {
            background-color: lightgray;
            filter: alpha(opacity=50);
            opacity: 0.5;
        }
        /* Verion 1.3.0*/
        .acadocnum {
            display: none !important;
        }

        .pagerdiv {
            margin-top: 20px;
        }

        .pginfo {
            border: 1px solid #808080;
            width: 100px;
            padding: 5px 20px;
            margin: 0 5px;
        }

        #pager .btns {
            vertical-align: middle;
        }

        #pager .disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }

        .noofrecdsspan {
            margin-left: 5%;
        }

        .overlay {
            position: fixed;
            z-index: 2000;
            height: 100%;
            width: 100%;
            top: 0;
            background-color: Black;
            filter: alpha(opacity=60);
            opacity: 0.6;
            -moz-opacity: 0.8;
        }

        .center {
            z-index: 1000;
            margin: 300px auto;
            padding: 10px;
            width: 130px;
            background-color: White;
            border-radius: 10px;
            filter: alpha(opacity=100);
            opacity: 1;
            -moz-opacity: 1;
        }

            .center img {
                height: 128px;
                width: 128px;
            }
        /* Version 1.3.0 - End*/

        /* Version 1.4.0 */
        .terminatedemployees, .terminatedemployees input {
            color: red !important;
        }

            .terminatedemployees input {
                border-color: black;
            }
        /* Version 1.4.0 - End*/
    </style>
</head>
<awt:CommonSiteHeader ID="CommonSiteHeader1" runat="server" />
<body>
    <!-- Maintenance section -->
    <form id="form1" runat="server">
        <asp:ScriptManager ID="ScriptManager1" runat="server"></asp:ScriptManager>
        <div id="debugMessage" runat="server" style="text-align: center; color: #FF0000; font-weight: bold;"></div>
        <div>
            <br />
        </div>

        <div id="divCurrPayPeriod" runat="server" style="text-align: center; font-weight: bold;">Pay Period:&nbsp;<asp:Label ID="lblPeriodStartDt" runat="server"></asp:Label>&nbsp;Thru:&nbsp;<asp:Label ID="lblPeriodEndDt" runat="server"></asp:Label></div>

        <asp:Button ID="btnMassUpdSubmit" runat="server" Text="Submit" ClientIDMode="Static" OnClick="MassUpdateSubmitBtn_Click" CssClass="displaynone" />
        <asp:UpdateProgress ID="UpdateProgress1" runat="server" DynamicLayout="true">
            <ProgressTemplate>
                <div class="overlay">
                    <div class="center">
                        <img src="Images/Loading_cg.gif" />
                    </div>
                </div>
            </ProgressTemplate>
        </asp:UpdateProgress>
        <asp:UpdatePanel ID="pnlGridContainer" runat="server" UpdateMode="Conditional">
            <ContentTemplate>
                <div id="divError2" runat="server" style="text-align: center; color: #FF0000; font-weight: bold;"></div>
                <div id="divMassUpdPopUp1"></div>
                <div id="divMassUpdPopUp" class="displaynone">
                    <div class="div80">
                        <span id="spnErrorMassUpdate" class="massupderror displaynone"></span>
                        <div class="mupdbtndiv floatleft">
                            <label for="dpnMassUpdCompany">
                                <span class="filterppspan floatleft">Company : </span>
                                <asp:DropDownList ID="dpnMassUpdCompany" runat="server" EnableViewState="false" ClientIDMode="Static" DataTextField="homCompanyCode" DataValueField="homCompanyCode" CssClass="filterdpncmpy">
                                    <asp:ListItem Value="" Text="Please select a company"></asp:ListItem>
                                </asp:DropDownList>
                                <span class="required">*</span>
                            </label>
                        </div>
                        <div class="mupdbtndiv floatleft">
                            <label for="txtEmpNumber">
                                <span class="filterppspan floatleft">Employee# : </span>
                                <asp:TextBox ID="txtEmpNumber" runat="server" ClientIDMode="Static" CssClass="filtertxtempno" onkeypress="ValidateNumericals(event)" MaxLength="6" placeholder="Please enter an Employee Number"></asp:TextBox>
                            </label>
                        </div>
                    </div>
                </div>
                <div class="mupdbtndiv floatleft">
                    <input type="button" value="Mass Update" onclick="OpenMassUpdDialog()" class="mupdbtns floatright" />
                </div>
                <asp:HiddenField ID="hdnCompany" runat="server" ClientIDMode="Static" />
                <asp:HiddenField ID="hdnEmpNo" runat="server" ClientIDMode="Static" />
                <asp:HiddenField ID="hidEdtRowIdx" runat="server" />
                <asp:HiddenField ID="hidPrevValInclExcl" runat="server" />
                <asp:HiddenField ID="hidPrevValPeriodEndDate" runat="server" />
                <asp:HiddenField ID="hidPrevValHours" runat="server" />
                <asp:HiddenField ID="hidPrevValGrossPay" runat="server" />
                <asp:HiddenField ID="hidPrevValPayDate" runat="server" />
                <asp:HiddenField ID="hidPrevValPayRate" runat="server" />
                <asp:HiddenField ID="hidPrevValPrevHours" runat="server" />
                <asp:HiddenField ID="hidPrevValPrevPayDate" runat="server" />
                <asp:HiddenField ID="hidPrevValPrevGrossPay" runat="server" />
                <asp:HiddenField ID="hidPrevRowBackColor" runat="server" />
                <asp:Button ID="btnMassUpdSave" runat="server" Text="Save" CssClass="displaynone" OnClick="saveUpdateACAData_OnClick" OnClientClick="return ValidateGrid(this, event)" />
                <div id="divGridContainer" runat="server" style="text-align: center; visibility: visible; font-size: 12px;">
                    <br />
                    <%-- Included Sorting - Version 1.3.0 --%>
                    <asp:GridView ID="grdHoursMaintenance" runat="server"
                        BackColor="White"
                        BorderColor="#999999"
                        BorderStyle="Solid"
                        BorderWidth="1px"
                        CellPadding="3"
                        EnableModelValidation="False"
                        ForeColor="Black"
                        GridLines="Vertical"
                        Width="100%"
                        AutoGenerateColumns="False"
                        Font-Size="12px"
                        EmptyDataText="No Records Available For Updating..."
                        AllowSorting="true"
                        OnSorting="GridHoursMaintenance_Sorting"
                        OnRowDataBound="GridHoursMaintenance_RowDataBound">
                        <AlternatingRowStyle BackColor="#CCCCCC" />
                        <FooterStyle BackColor="#CCCCCC" />
                        <HeaderStyle BackColor="Black" Font-Bold="True" ForeColor="White" />
                        <PagerStyle BackColor="#999999" ForeColor="Black" HorizontalAlign="Center" />
                        <SelectedRowStyle BackColor="#000099" Font-Bold="True" ForeColor="White" />
                        <SortedAscendingCellStyle BackColor="#F1F1F1" />
                        <SortedAscendingHeaderStyle BackColor="Gray" />
                        <SortedDescendingCellStyle BackColor="#CAC9C9" />
                        <SortedDescendingHeaderStyle BackColor="#383838" />
                        <Columns>
                            <asp:TemplateField HeaderText="">
                                <ItemTemplate>
                                    <asp:LinkButton ID="lnkEditRow" runat="server" OnClick="lnkEditRow_Click" Font-Bold="True">Edit</asp:LinkButton>
                                </ItemTemplate>
                            </asp:TemplateField>
                            <%-- Below line is commented, because the column has been removed from the grid - Version 1.3.0
                                <asp:TemplateField HeaderText="Updated?">
                                <ItemTemplate>
                                    <asp:Label ID="lblUpdated" runat="server" Text='<%# IIf(DirectCast(Container.DataItem, HoursMaintenanceItem).homIncludeExclude Is Nothing, "No", "Yes") %>'></asp:Label>
                                </ItemTemplate>
                            </asp:TemplateField>--%>

                            <asp:TemplateField HeaderText="EE #" SortExpression="homEmployeeNumber">
                                <ItemTemplate>
                                    <asp:Label ID="lblEmpNo" runat="server" Text='<%# CType(Container.DataItem, System.Data.DataRowView)("homEmployeeNumber") %>'></asp:Label>
                                    <asp:HiddenField ID="hidGenNo" runat="server" Value='<%# CType(Container.DataItem, System.Data.DataRowView)("homGenNumber")%>' />
                                    <asp:HiddenField ID="hidInsertRunId" runat="server" Value='<%# CType(Container.DataItem, System.Data.DataRowView)("homInsertRunID")%>' />
                                </ItemTemplate>
                            </asp:TemplateField>

                            <asp:BoundField HeaderText="Name" DataField="homNameFull" ReadOnly="True" SortExpression="homNameFull" />
                            <asp:BoundField HeaderText="Company" DataField="homCompanyCode" ReadOnly="True" SortExpression="homCompanyCode" />
                            <%-- Below line is commented, because the column has been removed from the grid - Version 1.3.0  
                                <asp:BoundField HeaderText="PerControl" DataField="homPerControl" ReadOnly="True" />--%>
                            <asp:BoundField HeaderText="Document #" DataField="homDocumentNumber" ReadOnly="True" ItemStyle-CssClass="acadocnum" HeaderStyle-CssClass="acadocnum" SortExpression="homDocumentNumber" />

                            <asp:BoundField DataField="homPayDate" HeaderText="Pay Date" DataFormatString="{0:MM/dd/yyyy}" SortExpression="homPayDate" />

                            <%-- Below lines are commented, because the column has been removed from the grid - Version 1.3.0  
                            <asp:BoundField DataField="homPayRate" HeaderText="Pay Rate" DataFormatString="{0:f3}" />
                            <asp:BoundField DataField="homGrossPay" HeaderText="Gross Pay" DataFormatString="{0:f2}" />--%>

                            <%--                            <asp:BoundField DataField="homTotEarnAmt" HeaderText="Total Earned Amt." DataFormatString="{0:f2}" />--%>
                            <asp:BoundField DataField="hotTypeDesc" HeaderText="Type" SortExpression="hotTypeDesc" />

                            <asp:BoundField DataField="homPeriodStartDate" HeaderText="Orig. Period Start Date" DataFormatString="{0:MM/dd/yyyy}" SortExpression="homPeriodStartDate" />
                            <asp:TemplateField HeaderText="Orig. Period End Date" SortExpression="homPeriodEndDate">
                                <ItemTemplate>
                                    <asp:Label ID="lblOrigPeriodEndDate" runat="server" Text='<%# CType(Container.DataItem, System.Data.DataRowView)("homPeriodEndDate")%>'></asp:Label>
                                </ItemTemplate>
                            </asp:TemplateField>
                            <%--<asp:BoundField DataField="homHours" HeaderText="Orig. Hours" DataFormatString="{0:f2}" SortExpression="homHours" />--%>
                            <asp:TemplateField HeaderText="Orig. Hours" SortExpression="homHours">
                                <ItemTemplate>
                                    <asp:Label ID="lblOrigHours" runat="server" Text='<%# CType(Container.DataItem, System.Data.DataRowView)("homHours")%>'></asp:Label>
                                </ItemTemplate>
                            </asp:TemplateField>
                            <asp:TemplateField HeaderText="Include?" SortExpression="homIncludeExclude">
                                <ItemTemplate>
                                    <asp:RadioButtonList ID="rblEditInclExcl" runat="server"
                                        Enabled="False"
                                        RepeatDirection="Horizontal"
                                        SelectedIndex='<%# IIf(CType(Container.DataItem, System.Data.DataRowView)("homIncludeExclude") = "I", 0, IIf(CType(Container.DataItem, System.Data.DataRowView)("homIncludeExclude") = "E", 1, -1))%>'
                                        Visible="True" AutoPostBack="True" OnSelectedIndexChanged="rblEditInclExcl_SelectedIndexChanged">
                                        <asp:ListItem Value="I">Yes</asp:ListItem>
                                        <asp:ListItem Value="E">No</asp:ListItem>
                                    </asp:RadioButtonList>
                                </ItemTemplate>
                            </asp:TemplateField>

                            <asp:TemplateField HeaderText="New Period End Date" SortExpression="homNewPeriodEndDate">
                                <ItemTemplate>
                                    <asp:TextBox ID="txtPeriodEndDate" runat="server"
                                        BackColor="Transparent"
                                        BorderStyle="None"
                                        Style="text-align: center"
                                        Enabled="False"
                                        Text='<%# CType(Container.DataItem, System.Data.DataRowView)("homNewPeriodEndDate")%>'
                                        Visible="True"
                                        Width="80px"
                                        AutoPostBack="True"
                                        OnTextChanged="txtPeriodEndDate_TextChanged"></asp:TextBox>
                                    <actk:CalendarExtender ID="txtPeriodEndDate_CalendarExtender" runat="server"
                                        DefaultView="Days"
                                        Format="MM/dd/yyyy"
                                        PopupPosition="BottomLeft"
                                        TargetControlID="txtPeriodEndDate"
                                        OnClientDateSelectionChanged="validateEndDate" />
                                </ItemTemplate>
                            </asp:TemplateField>

                            <asp:TemplateField HeaderText="Prev. Hours" SortExpression="apyHoursWorked">
                                <ItemTemplate>
                                    <asp:Label ID="lblPrevHours" runat="server" Text='<%# CType(Container.DataItem, System.Data.DataRowView)("apyHoursWorked")%>'></asp:Label>
                                </ItemTemplate>
                            </asp:TemplateField>
                            <asp:TemplateField HeaderText="New Hours" SortExpression="homNewHours">
                                <EditItemTemplate>
                                </EditItemTemplate>
                                <ItemTemplate>
                                    <asp:TextBox ID="txtHours" runat="server"
                                        Text='<%# CType(Container.DataItem, System.Data.DataRowView)("homNewHours")%>'
                                        Visible="True"
                                        Width="80px"
                                        Enabled="False"
                                        BackColor="Transparent"
                                        BorderStyle="None"
                                        Style="text-align: center"
                                        onkeydown="return onkeydown_validateHoursEntry(this, event)"
                                        onkeypress="return onkeypress_validateHoursEntry(this, event)"></asp:TextBox>
                                    <%--onblur="onblur_validateHours(this, event)"></asp:TextBox>--%>
                                </ItemTemplate>
                            </asp:TemplateField>

                            <%-- New Pay Date: What type of validation do we need to add. --%>
                            <asp:TemplateField HeaderText="Prev. Pay Date" SortExpression="apyPayDate">
                                <ItemTemplate>
                                    <asp:Label ID="lblPrevPayDate" runat="server" Text='<%# CType(Container.DataItem, System.Data.DataRowView)("apyPayDate")%>'></asp:Label>
                                </ItemTemplate>
                            </asp:TemplateField>
                            <asp:TemplateField HeaderText="New Pay Date" SortExpression="homNewPayDate">
                                <EditItemTemplate>
                                </EditItemTemplate>
                                <ItemTemplate>
                                    <asp:TextBox ID="txtPayDate" runat="server"
                                        Text='<%# CType(Container.DataItem, System.Data.DataRowView)("homNewPayDate")%>'
                                        Visible="True"
                                        Width="80px"
                                        Enabled="False"
                                        BackColor="Transparent"
                                        BorderStyle="None"
                                        Style="text-align: center"></asp:TextBox>
                                    <actk:CalendarExtender ID="txtPayDate_CalendarExtender" runat="server"
                                        DefaultView="Days"
                                        Format="MM/dd/yyyy"
                                        PopupPosition="BottomLeft"
                                        TargetControlID="txtPayDate"
                                        OnClientDateSelectionChanged="" />
                                </ItemTemplate>
                            </asp:TemplateField>

                            <%-- New Pay Rate: What type of validation do we need to add. --%>
                            <asp:TemplateField HeaderText="New Pay Rate" SortExpression="homNewPayRate">
                                <EditItemTemplate>
                                </EditItemTemplate>
                                <ItemTemplate>
                                    <asp:TextBox ID="txtPayRate" runat="server"
                                        Text='<%# CType(Container.DataItem, System.Data.DataRowView)("homNewPayRate")%>'
                                        Visible="True"
                                        Width="80px"
                                        Enabled="False"
                                        BackColor="Transparent"
                                        BorderStyle="None"
                                        Style="text-align: center"
                                        onkeydown="return onkeydown_validatePayRateEntry(this, event)"
                                        onkeypress="return onkeypress_validatePayRateEntry(this, event)"></asp:TextBox>
                                    <%--onblur="onblur_validatePayRate(this, event)"></asp:TextBox>--%>
                                </ItemTemplate>
                            </asp:TemplateField>

                            <%-- New Gross Pay: What type of validation do we need to add. --%>
                            <asp:TemplateField HeaderText="Prev. Gross Pay" SortExpression="apyGrossPay">
                                <ItemTemplate>
                                    <asp:Label ID="lblPrevGrossPay" runat="server" Text='<%# CType(Container.DataItem, System.Data.DataRowView)("apyGrossPay")%>'></asp:Label>
                                </ItemTemplate>
                            </asp:TemplateField>
                            <asp:TemplateField HeaderText="homGrossPay" SortExpression="homGrossPay" ItemStyle-CssClass="acadocnum" HeaderStyle-CssClass="acadocnum">
                                <ItemTemplate>
                                    <asp:Label ID="lblHomGrossPay" runat="server" Text='<%# CType(Container.DataItem, System.Data.DataRowView)("homGrossPay")%>'></asp:Label>
                                </ItemTemplate>
                            </asp:TemplateField>
                            <asp:TemplateField HeaderText="New Gross Pay" SortExpression="homNewGrossPay">
                                <EditItemTemplate>
                                </EditItemTemplate>
                                <ItemTemplate>
                                    <asp:TextBox ID="txtGrossPay" runat="server"
                                        Text='<%# CType(Container.DataItem, System.Data.DataRowView)("homNewGrossPay") %>'
                                        Visible="True"
                                        Width="80px"
                                        Enabled="False"
                                        BackColor="Transparent"
                                        BorderStyle="None"
                                        Style="text-align: center"
                                        onkeydown="return onkeydown_validateGrossPayEntry(this, event)"
                                        onkeypress="return onkeypress_validateGrossPayEntry(this, event)"></asp:TextBox>
                                    <%--onblur="onblur_validateGrossPay(this, event)"></asp:TextBox>--%>
                                </ItemTemplate>
                            </asp:TemplateField>

                            <asp:TemplateField HeaderText="" ItemStyle-HorizontalAlign="Center">
                                <ItemTemplate>
                                    <asp:LinkButton ID="lnkSaveRow" runat="server"
                                        Visible="False"
                                        OnClick="lnkSaveRow_Click"
                                        OnClientClick="return full_validate(this, event)" Font-Bold="True">Save</asp:LinkButton>
                                    <%--<asp:Label ID="lblPipe" runat="server" Text=" | " Visible="False"></asp:Label>--%>
                                    <br />
                                    <asp:LinkButton ID="lnkCancelRow" runat="server"
                                        Visible="False"
                                        OnClick="lnkCancelRow_Click"
                                        OnClientClick="return confirm('Are you sure you wish to Cancel?\n\nClick Ok to discard the changes to the current row.\nClick Cancel to resume editing the current row.')" Font-Bold="True">Cancel</asp:LinkButton>
                                    <asp:CheckBox ID="chkbxRwEdited" runat="server" CssClass="displaynone editchkbx" />
                                </ItemTemplate>
                            </asp:TemplateField>

                            <asp:TemplateField Visible="false" SortExpression="hotSumPrevSentHrsGrossWithCur">
                                <ItemTemplate>
                                    <asp:Label ID="lblSumPrevSentHoursAndGrossWithCurrent" runat="server" Text='<%# CType(Container.DataItem, System.Data.DataRowView)("hotSumPrevSentHrsGrossWithCur")%>'></asp:Label>
                                </ItemTemplate>
                            </asp:TemplateField>
                            <%-- Newly added column to mention the employee status but hiddden - Included in Version 1.4.0 --%>
                            <asp:TemplateField HeaderText="Employee Status" SortExpression="EecEmplStatus" ItemStyle-CssClass="acadocnum" HeaderStyle-CssClass="acadocnum">
                                <ItemTemplate>
                                    <asp:Label ID="lblEmplStatus" runat="server" Text='<%# CType(Container.DataItem, System.Data.DataRowView)("EecEmplStatus")%>'></asp:Label>
                                    <input type="hidden" runat="server" id="hdnEmplStatus" value='<%# CType(Container.DataItem, System.Data.DataRowView)("EecEmplStatus")%>' />
                                </ItemTemplate>
                            </asp:TemplateField>
                        </Columns>
                    </asp:GridView>
                    <%-- Included Pager - Version 1.3.0 --%>
                    <div id="pager" class="pagerdiv" runat="server">
                        <div>
                            <asp:ImageButton ID="ImgFirstBtn" ImageUrl="Images/Pager/first.png" CssClass="btns" CommandName="First" runat="server" OnCommand="grdHoursMaintenance_PageIndexChange" OnClientClick="return ValidateIsSavedOnACAPaging(this)" />
                            <asp:ImageButton ID="ImgPrevBtn" ImageUrl="Images/Pager/prev.png" CssClass="btns" CommandName="Previous" runat="server" OnCommand="grdHoursMaintenance_PageIndexChange" OnClientClick="return ValidateIsSavedOnACAPaging(this)" />
                            <span runat="server" id="LblPagerInfo" class="pginfo"></span>
                            <asp:ImageButton ID="ImgNextBtn" ImageUrl="Images/Pager/next.png" CssClass="btns" CommandName="Next" runat="server" OnCommand="grdHoursMaintenance_PageIndexChange" OnClientClick="return ValidateIsSavedOnACAPaging(this)" />
                            <asp:ImageButton ID="ImgLastBtn" ImageUrl="Images/Pager/last.png" CssClass="btns" CommandName="Last" runat="server" OnCommand="grdHoursMaintenance_PageIndexChange" OnClientClick="return ValidateIsSavedOnACAPaging(this)" />

                            <span class="noofrecdsspan">Number of records to display : </span>
                            <asp:DropDownList ID="PageSizeDpn" runat="server" AutoPostBack="true" ClientIDMode="Static" OnSelectedIndexChanged="PageSizeDpn_SelectedIndexChanged" onchange="if(!ValidateEditingOnPageResize(this)){ return false;}">
                                <asp:ListItem Text="10" Value="10"></asp:ListItem>
                                <asp:ListItem Text="20" Value="20"></asp:ListItem>
                                <asp:ListItem Text="25" Value="25" Selected="True"></asp:ListItem>
                                <asp:ListItem Text="50" Value="50"></asp:ListItem>
                                <asp:ListItem Text="100" Value="100"></asp:ListItem>
                                <asp:ListItem Text="150" Value="150"></asp:ListItem>
                                <asp:ListItem Text="200" Value="200"></asp:ListItem>
                                <asp:ListItem Text="250" Value="250"></asp:ListItem>
                            </asp:DropDownList>
                        </div>
                        <input type="hidden" runat="server" id="HdnCurrentPage" value="1" />
                        <input type="hidden" runat="server" id="HdnTotalPages" value="1" />
                        <input type="hidden" runat="server" id="HdnSortby" value="homIncludeExclude, homNameFull, homEmployeeNumber" />
                        <input type="hidden" runat="server" id="HdnSortDirection" value="ASC" />
                        <input type="hidden" runat="server" id="HdnBackColor" value="UnmaintainedRecords" />
                        <%-- Included to store the maintenance type to handle in pageing and sorting events - Version 1.5.0 --%>
                        <input type="hidden" runat="server" id="HdnMaintenanceType" value="false" />
                        <%-- Included to store the flags neccessary for Paging events - Version 1.7.0 --%>
                        <input type="hidden" runat="server" id="hdnContinuePaging" />
                        <input type="hidden" runat="server" id="hdnPageSizeDpnEveFire" />
                        <input type="hidden" runat="server" id="hdnPrevPageSizeDpnVal" />
                        <input type="hidden" runat="server" id="HdnIsRowEdited" value="0" />
                        <input type="hidden" runat="server" id="hdnMassUpdatePPOpen" value="0" />
                    </div>
                    <%-- Included Pager - Version 1.3.0 - Ends --%>
                    <div>
                        <br />
                    </div>
                </div>
            </ContentTemplate>

        </asp:UpdatePanel>
        <!-- Message Popups -->
        <asp:UpdatePanel ID="pnlShowNewRecords" runat="server">
            <ContentTemplate>
                <asp:Button ID="Button1" runat="server" Style="display: none" />
                <actk:ModalPopupExtender ID="mdlShowRecords" runat="server"
                    BehaviorID=""
                    TargetControlID="Button1"
                    PopupControlID="Panel1"
                    OkControlID=""
                    DropShadow="True"
                    PopupDragHandleControlID="header" BackgroundCssClass="ModalPopupBG">
                </actk:ModalPopupExtender>

                <asp:Panel ID="Panel1" runat="server" Style="text-align: center; display: none; padding: 10px; border: 1px; border-style: solid;" BackColor="White" Width="450px">
                    <div id="divMdlError1" runat="server" style="text-align: center; color: #FF0000; font-weight: bold;"></div>

                    <p id="parShowNewRecordsMessage1" runat="server" style="font-weight: bold">
                        There is a combination of records that have and have not been maintenanced.<br />
                        Would you like to view only the records that have not been maintenanced or all available records?
                    </p>
                    <p>
                        <asp:Button ID="btnShowNew" runat="server" Text="Show un-maintenanced" />
                        <asp:Button ID="btnShowAll" runat="server" Text="Show All" />
                    </p>

                </asp:Panel>
            </ContentTemplate>
        </asp:UpdatePanel>
        <asp:UpdatePanel ID="pnlRecordsSent" runat="server">
            <ContentTemplate>
                <asp:Button ID="Button2" runat="server" Style="display: none" />
                <actk:ModalPopupExtender ID="mdlRecordsSent" runat="server"
                    BehaviorID=""
                    TargetControlID="Button2"
                    PopupControlID="Panel2"
                    DropShadow="True"
                    PopupDragHandleControlID="header" BackgroundCssClass="ModalPopupBG">
                </actk:ModalPopupExtender>

                <asp:Panel ID="Panel2" runat="server" Style="display: none; text-align: center; padding: 10px; border: 1px; border-style: solid;" BackColor="White" Width="400px">

                    <p id="parHeaderProcessMessage" runat="server" style="font-weight: bold">
                        All records for this group have been sent. The last record edited was not saved. 
                        <br />
                        The Grid will now be refreshed with any available records for editing.
                    </p>

                    <p style="text-align: center;">
                        <asp:Button ID="btnClose" runat="server" Text="Close" OnClick="btnClose_Click" />
                    </p>

                </asp:Panel>
            </ContentTemplate>
        </asp:UpdatePanel>

    </form>

    <awt:CommonSiteFooter ID="CommonSiteFooter1" runat="server" />
</body>
</html>
<script type="text/javascript">
    setGrdViewId('<%= grdHoursMaintenance.ClientID %>');
    // To scroll the page to top on pagination or change in page size - Version 1.3.0
    function ResetScrollPosition() {
        window.scrollTo(0, 0);
    }
</script>

