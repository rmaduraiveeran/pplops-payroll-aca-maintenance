var grdViewId = null;
function setGrdViewId(str) {
    grdViewId = str
}

function validateEndDate(sender, e) {
    var rMessage = checkEndDate_AjaxCalEx(sender, e)

    if (rMessage.length > 0) {
        alert(rMessage)
        sender.focus;
        return false;
    }

    return true;
}

function checkEndDate_AjaxCalEx(sender, e) {
    var message = '';

    var senderIdParts = sender._id.split('_');

    var gvControl = document.getElementById(grdViewId);
    var gvRows = gvControl.rows;
    var gvRowCnt = gvRows.length;

    // find the active end date txtbox
    var elTxtEndDate = null;

    var row = gvRows[parseInt(senderIdParts[senderIdParts.length - 1]) + 1];
    // find all the inputs
    var rInputs = row.getElementsByTagName('input');
    // find the controls we want for validation.
    for (var j = 0; j < rInputs.length; j++) {
        var tbIdParts = rInputs[j].id.split('_');

        if (rInputs[j].id.indexOf('txtPeriodEndDate') > -1 && tbIdParts[tbIdParts.length - 1] == senderIdParts[senderIdParts.length - 1]) {
            elTxtEndDate = rInputs[j];
        }
    }

    // unable to validate just return;
    if (elTxtEndDate == null) {
        return message;
    }

    elTxtEndDate.style.backgroundColor = 'LightBlue';
    // Ajax Cal ex Saturday is day 5, Monday is 0
    if (sender._selectedDate.getDay() != 5) {
        message = 'You can only select Saturdays for an end date.';
        elTxtEndDate.style.backgroundColor = 'yellow';
        //reInitializeCalendarExtender(sender, e, elTxtEndDate.value)
    }

     return message;

}

function checkEndDate_TxtBx(sender, e){
    var message = '';

    var senderIdParts = sender.id.split('_');

    var gvControl = document.getElementById(grdViewId);
    var gvRows = gvControl.rows;
    var gvRowCnt = gvRows.length;

    // find the active end date txtbox
    var elTxtEndDate = null;

    var row = gvRows[parseInt(senderIdParts[senderIdParts.length - 1]) + 1];
    // find all the inputs
    var rInputs = row.getElementsByTagName('input');
    // find the controls we want for validation.
    for (var j = 0; j < rInputs.length; j++) {
        var tbIdParts = rInputs[j].id.split('_');

        if (rInputs[j].id.indexOf('txtPeriodEndDate') > -1 && tbIdParts[tbIdParts.length - 1] == senderIdParts[senderIdParts.length - 1]) {
            elTxtEndDate = rInputs[j];
        }
    }

    // unable to validate just return;
    if (elTxtEndDate == null) {
        return message;
    }

    elTxtEndDate.style.backgroundColor = 'LightBlue';
    
    var dt = new Date(elTxtEndDate.value);

    if (dt.getDay() != 6) {
        message = 'You can only select Saturdays for an end date.';
        elTxtEndDate.style.backgroundColor = 'yellow';
    }

    return message;

}

//function onblur_validateHours(sender, e) {
//    var message = checkHours(sender, e);
//    var bReturn_Value = (message.length == 0);

//    if (!bReturn_Value) {
//        alert(message);
//        sender.focus();
//    }

//    return bReturn_Value;
//}

function checkHours(sender, e) {
    var message = '';
    // Both expressions only allow positive values.
    //decimal only expression: /^\d+\.\d{0,2}$/
    var regexp = /^\d+(\.\d{1,2})?$/;

    var senderIdParts = sender.id.split('_');
    var gvControl = document.getElementById(grdViewId);
    var gvRows = gvControl.rows;
    var gvRowCnt = gvRows.length;

    var elTxtHours = null, empStatus=null;

    var row = gvRows[parseInt(senderIdParts[senderIdParts.length - 1]) + 1];
    // find all the inputs
    var rInputs = row.getElementsByTagName('input');
    // find the controls we want for validation.
    for (var j = 0; j < rInputs.length; j++) {
        var tbIdParts = rInputs[j].id.split('_');

        if (rInputs[j].id.indexOf('txtHours') > -1 && tbIdParts[tbIdParts.length - 1] == senderIdParts[senderIdParts.length - 1]) {
            elTxtHours = rInputs[j];
        }
        if (rInputs[j].id.indexOf('hdnEmplStatus') > -1 && tbIdParts[tbIdParts.length - 1] == senderIdParts[senderIdParts.length - 1]) {
            empStatus = rInputs[j];
        }
    }

    // unable to validate just return;
    if (elTxtHours == null) {
        return message;
    }

    // Commented in Version 1.4.0 -> After checking the employee is terminated or not, background color will be set from code behind
    if (empStatus != null && empStatus.value != 'T') {
        elTxtHours.style.backgroundColor = 'LightBlue';
    }

    if (elTxtHours.value.length == 0) {
        message = 'Value of zero or greater is required.';

    } else if (!regexp.test(elTxtHours.value)) {
        if (elTxtHours.value.indexOf('-') > -1) {
            message = 'Negative hour amounts are not valid.';

        } else {
            message = 'Invalid Hours entry.';
        }
    }

    if (message.length > 0) {
        elTxtHours.style.backgroundColor = 'Yellow'
    }

    return message;
}

function onkeydown_validateHoursEntry(sender, e) {
    var unicode = e.charCode ? e.charCode : e.keyCode
    var bReturn_Value = true;
    var message = ''

    if (unicode == 9) { //tab key
        message = checkHours(sender, e);
        bReturn_Value = (message.length == 0);

        if (!bReturn_Value) {
            alert(message);
            sender.focus();
        }
    }

    return bReturn_Value;
}

function onkeypress_validateHoursEntry(sender, e) {
    var unicode = e.charCode ? e.charCode : e.keyCode
    var bReturn_Value = true;

    if (unicode != 8 && unicode != 46 && unicode != 9) { //if the key isn't the backspace, period  or tab key (which we should allow)
        if (unicode < 48 || unicode > 57) //if not a number
            bReturn_Value = false; //disable key press
    }

    return bReturn_Value;
}

// ---- new fields validation
function checkPayRate(sender, e) {
    var message = '';
    // allow only positive decimal values
    //var regexp = /^\d+(\.\d{1,2})?$/;
    var regexp = /^\d+(\.\d{1,3})?$/;

    // find the grid view
    var senderIdParts = sender.id.split('_');
    var gvControl = document.getElementById(grdViewId);
    var gvRows = gvControl.rows;
    var gvRowCnt = gvRows.length;

    // control element
    var elTxtPayRate = null;

    // get the row that contains the control
    var row = gvRows[parseInt(senderIdParts[senderIdParts.length - 1]) + 1];

    // get all the input controls for this row
    var rInputs = row.getElementsByTagName('input');

    // find the control we wnat to validate
    for (var j = 0; j < rInputs.length; j++) {
        var tbIdParts = rInputs[j].id.split('_');

        if (rInputs[j].id.indexOf('txtPayRate') > -1 && tbIdParts[tbIdParts.length - 1] == senderIdParts[senderIdParts.length - 1]) {
            elTxtPayRate = rInputs[j];
        }
    }

    // unable to validate just return
    if (elTxtPayRate == null) {
        return message;
    }

    elTxtPayRate.style.backgroundColor = 'LightBlue'

    if (elTxtPayRate.value.length == 0) {
        message = 'Value of zero or greater is required.';

    } else if (!regexp.test(elTxtPayRate.value)) {
        if (elTxtPayRate.value.indexOf('-') > -1) {
            message = 'Negative pay rate amounts are not valid.';

        } else {
            message = 'Invalid Pay Rate entry.';
        }
    }

    if (message.length > 0) {
        elTxtPayRate.style.backgroundColor = 'Yellow'
    }

    return message;

}

function onkeydown_validatePayRateEntry(sender, e) {

    var unicode = e.charCode ? e.charCode : e.keyCode
    var bReturn_Value = true;
    var message = ''

    if (unicode == 9) { //tab key
        message = checkPayRate(sender, e);
        bReturn_Value = (message.length == 0);

        if (!bReturn_Value) {
            alert(message);
            sender.focus();
        }
    }

    return bReturn_Value;
}

function onkeypress_validatePayRateEntry(sender, e) {
    var unicode = e.charCode ? e.charCode : e.keyCode
    var bReturn_Value = true;

    if (unicode != 8 && unicode != 46 && unicode != 9) { //if the key isn't the backspace, period  or tab key (which we should allow)
        if (unicode < 48 || unicode > 57) //if not a number
            bReturn_Value = false; //disable key press
    }

    return bReturn_Value;
}

//function onblur_validatePayRate(sender, e) {
//    var message = checkPayRate(sender, e);
//    var bReturn_Value = (message.length == 0);

//    if (!bReturn_Value) {
//        alert(message);
//        sender.focus();
//    }

//    return bReturn_Value;

//}

function checkGrossPay(sender, e) {
    var message = '';
    // allow only positive decimal values
    var regexp = /^\d+(\.\d{1,2})?$/;

    // find the grid view
    var senderIdParts = sender.id.split('_');
    var gvControl = document.getElementById(grdViewId);
    var gvRows = gvControl.rows;
    var gvRowCnt = gvRows.length;

    // control element
    var elTxtGrossPay = null;

    // get the row that contains the control
    var row = gvRows[parseInt(senderIdParts[senderIdParts.length - 1]) + 1];

    // get all the input controls for this row
    var rInputs = row.getElementsByTagName('input');

    // find the control we wnat to validate
    for (var j = 0; j < rInputs.length; j++) {
        var tbIdParts = rInputs[j].id.split('_');

        if (rInputs[j].id.indexOf('txtGrossPay') > -1 && tbIdParts[tbIdParts.length - 1] == senderIdParts[senderIdParts.length - 1]) {
            elTxtGrossPay = rInputs[j];
        }
    }

    // unable to validate just return
    if (elTxtGrossPay == null) {
        return message;
    }

    elTxtGrossPay.style.backgroundColor = 'LightBlue'

    if (elTxtGrossPay.value.length == 0) {
        message = 'Value of zero or greater is required.';

    } else if (!regexp.test(elTxtGrossPay.value)) {
        if (elTxtGrossPay.value.indexOf('-') > -1) {
            message = 'Negative gross pay amounts are not valid.';

        } else {
            message = 'Invalid Gross Pay entry.';
        }
    }

    if (message.length > 0) {
        elTxtGrossPay.style.backgroundColor = 'Yellow'
    }

    return message;

}

function onkeydown_validateGrossPayEntry(sender, e) {

    var unicode = e.charCode ? e.charCode : e.keyCode
    var bReturn_Value = true;
    var message = ''

    if (unicode == 9) { //tab key
        message = checkGrossPay(sender, e);
        bReturn_Value = (message.length == 0);

        if (!bReturn_Value) {
            alert(message);
            sender.focus();
        }
    }

    return bReturn_Value;
}

function onkeypress_validateGrossPayEntry(sender, e) {
    var unicode = e.charCode ? e.charCode : e.keyCode
    var bReturn_Value = true;

    if (unicode != 8 && unicode != 46 && unicode != 9) { //if the key isn't the backspace, period  or tab key (which we should allow)
        if (unicode < 48 || unicode > 57) //if not a number
            bReturn_Value = false; //disable key press
    }

    return bReturn_Value;
}

//function onblur_validateGrossPay(sender, e) {
//    var message = checkGrossPay(sender, e);
//    var bReturn_Value = (message.length == 0);

//    if (!bReturn_Value) {
//        alert(message);
//        sender.focus();
//    }

//    return bReturn_Value;

//}
/// ------------------

function excludedRow(sender, e) {
    var bExcludedRow = false;

    var gvControl = document.getElementById(grdViewId)
    var gvRows = gvControl.rows;

    var radioButtonsPairs = new Array();

    var senderIdParts = sender.id.split('_');
    var row = gvRows[parseInt(senderIdParts[senderIdParts.length - 1]) + 1];
    var inputs = row.getElementsByTagName('input');

    for (j = 0; j < inputs.length; j++) {
        var type = inputs[j].getAttributeNode('type');

        if (type != null && type.value == 'radio') {
            if (inputs[j].checked && inputs[j].value == 'E') {
                bExcludedRow = true;
               
            }
        }
    }

    return bExcludedRow;
}

function checkInclExcl(sender, e){
    var message = '';
    var gvControl = document.getElementById(grdViewId)
    var gvRows = gvControl.rows;

    var radioButtonsPairs = new Array();

    var senderIdParts = sender.id.split('_');
    var row = gvRows[parseInt(senderIdParts[senderIdParts.length - 1]) + 1];
    var inputs = row.getElementsByTagName('input');

    var hold = null;
    for (j = 0; j < inputs.length; j++) {
        var type = inputs[j].getAttributeNode('type');
        if (type != null && type.value == 'radio') {

            if (hold == null) {
                hold = inputs[j];

            } else {
                radioButtonsPairs.push([hold, inputs[j]])
            }
        }
    }

    radioButtonsPairs[0][0].parentNode.parentNode.bgColor = 'LightBlue';

    if (!radioButtonsPairs[0][0].checked && !radioButtonsPairs[0][1].checked) {
        radioButtonsPairs[0][0].parentNode.parentNode.bgColor = 'yellow';
        message = '"Include?" must be set to Yes or No.'
    }

    return message;
}

/* Validate the grid row - seperated from full_validate method - 1.6.0 */
function GridRowValidation(sender, e) {
    var curMessage = '';
    var fullMessage = '';

    curMessage = checkInclExcl(sender, e);
    fullMessage = addNewLine(curMessage);

    if (!excludedRow(sender, e)) {
        curMessage = checkHours(sender, e);
        fullMessage += addNewLine(curMessage);

        curMessage = checkEndDate_TxtBx(sender, e);
        fullMessage += addNewLine(curMessage);

        curMessage = checkPayRate(sender, e);
        fullMessage += addNewLine(curMessage);

        curMessage = checkGrossPay(sender, e);
        fullMessage += addNewLine(curMessage);

    }
    return fullMessage;
}

function full_validate(sender, e) {
    var fullMessage = GridRowValidation(sender, e);

    if (fullMessage.length > 0) {
        alert(fullMessage);
    }

    return (fullMessage.length == 0);
}

function addNewLine(message) {
    var updtMessage = '';

    if (message.length > 0) {
        updtMessage += message + '\n\n';
    }

    return updtMessage;
}
function reInitializeCalendarExtender(sender, args, currentValue) {
    //var todaysDate = new Date();
    //var fmtDate = (todaysDate.getMonth() + 1 + '/' + todaysDate.getDate() + '/' + todaysDate.getFullYear());
    //sender._selectedDate = todaysDate; //set back to current date
    // timeout to let the page settle before showing the date picker
    setTimeout(function () { sender._textbox.set_Value(currentValue); sender.show(); }, 200);

}

function DaysDiff(startDate, endDate, inclusiveDays) {
    var start = new Date(startDate);
    start.setHours(0, 0, 0, 0); // Sets hours, minutes, seconds, and milliseconds

    var end = new Date(endDate);
    end.setHours(0, 0, 0, 0);

    var diff = null

    if (inclusiveDays){
        diff = Math.round((end - start) / 86400000) + 1;
    } else {
        diff = Math.round((end - start) / 86400000);
    }

    return diff
}

/* Validates the row on paging event and if edited then opens up for Prompt window for saving the edited data - 1.7.0 */
function ValidateIsRowEdited(isExit, element, type) {
    fullMessage = '';
    if ($('#hdnMassUpdatePPOpen').val() == '0') {
        if ($('#HdnIsRowEdited').val() == 1) {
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
                                  $("[id=grdHoursMaintenance_chkbxRwEdited_" + $('#hidEdtRowIdx').val() + "]").prop("checked", true);
                                  $("[id=btnMassUpdSave]").click();
                                  if (fullMessage == '') {
                                      $('#HdnIsRowEdited').val('0');
                                      ResetScrollPosition();
                                      setTimeout(CommonACAPagingTriggerEvent(type, element), 5000);
                                  }
                                  else {
                                      $('#UpdateProgress1').hide();
                                      $('#hdnContinuePaging').val('false');
                                      $('#HdnIsRowEdited').val('1');
                                      $('#PageSizeDpn').prop('selectedIndex', $('#hdnPrevPageSizeDpnVal').val());
                                      return false;
                                  }
                              },
                              "No": function () {
                                  $(this).dialog("close");
                                  $('#UpdateProgress1').show();
                                  ResetScrollPosition();
                                  $('#HdnIsRowEdited').val('0');
                                  setTimeout(CommonACAPagingTriggerEvent(type, element), 5000);
                                  return true;
                              }
                          }
                      });
            return false;
        }
        else {
            return true;
        }
    }
    else {
        $('#divMassUpdPopUp1 div.ui-dialog-buttonset .ui-button').first().click();
        return true;
    }
}

/* Validate whether to continue the paging event or not - 1.7.0 */
function ValidateIsSavedOnACAPaging(element, type) {
    if (($('#hdnContinuePaging').val() == 'true' && $('#HdnIsRowEdited').val() == 0) || ValidateIsRowEdited(false, element, type)) {
        ResetScrollPosition();
        $('#hdnContinuePaging').val('');
        return true;
    }
    else {
        return false;
    }
}

/* Trigger Event after validation - 1.7.0 */
function CommonACAPagingTriggerEvent(type, element) {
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


function ValidateEditingOnPageResize(element) {
    if ($('#hdnContinuePaging').val() == 'true' && $('#HdnIsRowEdited').val() == 0) {
        $('#HdnCurrentPage').val('1');
        ResetScrollPosition();
        $('#hdnContinuePaging').val('');
        return true;
    }
    else {
        fullMessage = '';
        if ($('#hdnMassUpdatePPOpen').val() == '0' && $('#HdnIsRowEdited').val() == 1) {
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
                                  $("[id=grdHoursMaintenance_chkbxRwEdited_" + $('#hidEdtRowIdx').val() + "]").prop("checked", true);
                                  $("[id=btnMassUpdSave]").click();
                                  if (fullMessage == '') {
                                      ResetScrollPosition();
                                      $('#HdnIsRowEdited').val('0');
                                      setTimeout( CommonACAPagingTriggerEvent("size", element),5000);
                                      return true;
                                  }
                                  else {
                                      $('#UpdateProgress1').hide();
                                      $('#hdnContinuePaging').val('false');
                                      $('#HdnIsRowEdited').val('1');
                                      $('#PageSizeDpn').prop('selectedIndex', $('#hdnPrevPageSizeDpnVal').val());
                                      return false;
                                  }
                              },
                              "No": function () {
                                  $(this).dialog("close");
                                  $('#UpdateProgress1').show();
                                  ResetScrollPosition();
                                  $('#HdnIsRowEdited').val('0');
                                  setTimeout(CommonACAPagingTriggerEvent("size", element), 5000);
                                return true;
                              }
                          }
                      });
            return false;
        }
        return true;
    }
}