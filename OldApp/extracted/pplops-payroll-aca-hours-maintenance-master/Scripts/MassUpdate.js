function OpenMassUpdDialog() {
    ClearMassUpdPopUp();
    $('#hdnMassUpdatePPOpen').val('1');
    $('#spnErrorMassUpdate').text('').removeClass('displayblock').addClass('displaynone');
    $("#divMassUpdPopUp").dialog({
        modal: true,
        show: 'slide',
        width: 400,
        title: ('ACA Maintenance'),
        appendTo: "#divMassUpdPopUp1",
        buttons: {
            "Submit": function () {
                if ($('#dpnMassUpdCompany').val() == null || $('#dpnMassUpdCompany').val() == '') {
                    $('#spnErrorMassUpdate').text('Company is Mandatory. Please select a company.').addClass('displayblock').removeClass('displaynone');
                    $('#dpnMassUpdCompany').addClass('mancompdpn');
                    return false;
                }
                else {
                    $('#dpnMassUpdCompany').removeClass('mancompdpn');
                    if (isNaN($('#txtEmpNumber').val())) {
                        $("#spnErrorMassUpdate").text("Please enter only numerical values.").addClass('displayblock').removeClass('displaynone');
                        return false;
                    }
                    $(this).dialog("close");
                    $('#UpdateProgress1').show();
                    $("[id*=btnMassUpdSubmit]").click();
                }
            },
            "Cancel": function () {
                ClearMassUpdPopUp();
                $(this).dialog("close");
            }
        }
    }).show();
    $('#divMassUpdPopUp1 div.ui-dialog-buttonset .ui-button').first().focus();    
    $('#divMassUpdPopUp1 .ui-dialog-titlebar-close').click(function () {
        ClearMassUpdPopUp();
    });
}

function ClearMassUpdPopUp() {
    $('#dpnMassUpdCompany').val('').removeClass('mancompdpn');
    $('#txtEmpNumber').val('');
    $('#spnErrorMassUpdate').text('').removeClass('displayblock').addClass('displaynone');
    $("#divMassUpdPopUp1").text('');
    $('#hdnMassUpdatePPOpen').val('0');
}

function ValidateNumericals(e) {
    //if the letter is not digit then display error and don't type anything 
    $('#dpnMassUpdCompany').removeClass('mancompdpn');
    if (e.keyCode != 13 && (e.which != 8 && e.which != 0 && (e.which < 48 || e.which > 57))) {
        //display error message
        $("#spnErrorMassUpdate").text("Please enter only numerical values.").addClass('displayblock').removeClass('displaynone');
        e.preventDefault();
        return false;
    }
    else if (e.keyCode == 13) {
        if ($('#dpnMassUpdCompany').val() == '') {
            $('#spnErrorMassUpdate').text('Company is Mandatory. Please select a company.').addClass('displayblock').removeClass('displaynone');
            $('#dpnMassUpdCompany').addClass('mancompdpn');
            e.preventDefault();
            return false;
        }
        else if (!isNaN($('#txtEmpNumber').val())) {
            $('#spnErrorMassUpdate').text('').removeClass('displayblock').addClass('displaynone');
            return true;
        }
        else {
            $("#spnErrorMassUpdate").text("Please enter only numerical values.").addClass('displayblock').removeClass('displaynone');
            e.preventDefault();
            return false;
        }         
    }
    $('#spnErrorMassUpdate').text('').removeClass('displayblock').addClass('displaynone');
    return true;
}

function OpenMassUpdSelectAllDialog() {
    ClearMassUpdSelectAllDialog();
    $("#divMassUpdSelectAllPopUp").dialog({
        modal: true,
        show: 'slide',
        width: 400,
        title: ('ACA Maintenance'),
        appendTo: "#divMassUpdSelectAllPopUp1",
        buttons: {
            "Submit": function () {
                if ($('#rblMassUpdEditInclExcl input').is(':checked')) {
                    $(this).dialog("close");
                    $('#UpdateProgress1').show();
                    $('#spnErrMassUpdate').removeClass('displayblock').addClass('displaynone');
                    $("[id*=btnMassUpdEditInclExclSubmit]").click();
                } else {
                    $('#spnErrMassUpdate').addClass('displayblock').removeClass('displaynone');
                }       
            },
            "Cancel": function () {
                ClearMassUpdSelectAllDialog();
                $(this).dialog("close");
            }
        }
    }).show();
    $('#divMassUpdSelectAllPopUp1 .ui-dialog-titlebar-close').click(function () {
        ClearMassUpdSelectAllDialog(); 
    });
}

function ClearMassUpdSelectAllDialog() {
    $('#rblMassUpdEditInclExcl input[type=radio]').removeProp('checked');
    $('#spnErrMassUpdate').removeClass('displayblock').addClass('displaynone');
}

function ValidateIsSaved(isExit,element,type) {
    if ($("#divGridContainer input[type=checkbox]:checked").length > 0) {
          $('<div></div>').appendTo('body')
                    .html('<div><h4>Would you like to save the changes ?</h4></div>')
                    .dialog({
                        modal: true, zIndex: 10000, autoOpen: true,
                        title: ('ACA Maintenance'),
                        width: 'auto', resizable: false,
                        buttons: {
                            "Yes": function () {
                                $(this).dialog("close");
                                $('#UpdateProgress1').show();
                                $("[id*=btnMassUpdSave]").click();
                                if (isExit && fullMessage == '')
                                    document.location.href = "./ACAHoursMaintenance.aspx";
                                else if (fullMessage == '') {    
                                    CommonPagingTriggerEvent(type, element)
                                }
                                else {
                                    $('#UpdateProgress1').hide();                                    
                                    $('#hdnContinuePaging').val('false');
                                    $('#PageSizeDpn').prop('selectedIndex', $('#hdnPrevPageSizeDpnVal').val());
                                    return false;
                                }
                            },
                            "No": function () {
                                $(this).dialog("close");
                                $('#UpdateProgress1').show();
                                if (isExit)
                                    document.location.href = "./ACAHoursMaintenance.aspx";
                                else {                                    
                                    CommonPagingTriggerEvent(type, element)
                                }
                                return true;
                            }
                        }
                    });
          return false;
    }
    else
        return true;
}

function CommonPagingTriggerEvent(type, element) {
    $('#hdnContinuePaging').val('true');
    $('#hdnPageSizeDpnEveFire').val('');
    if (type == 'size') {
       $('#HdnCurrentPage').val('1');
       $(element).trigger('change');       
    }
    else {
        $(element).click();
    }
}

function ValidateIsSavedOnPaging(element,type) {
    if ($('#hdnContinuePaging').val() == 'true' || ValidateIsSaved(false, element, type)) {
        ResetScrollPosition();
        $('#hdnContinuePaging').val('');
        return true;
    }
    else {       
        return false;
    }
}
var fullMessage='';
function ValidateGrid(e) {
    var editedRowChkbxs = $("#divGridContainer input[type=checkbox]:checked");
    var result = 0;
        fullMessage = '';
    if ($(editedRowChkbxs).length > 0) {
        $(editedRowChkbxs).each(function () {
            fullMessage += GridRowValidation(this, e);
            if (fullMessage.length > 0) {
                result++;
            }
        });
        if (result == 0)
            return true;
        else {
            alert('Please correct the below errors:\r\n' + fullMessage);
            return false;
        }
    }
    else {
        alert('No changes made !!');
        return false;
    }
}


