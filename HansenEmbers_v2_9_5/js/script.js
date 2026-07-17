// Future website interactions will go here.

document.addEventListener("DOMContentLoaded",()=>{
 const form=document.getElementById("quote-form"); if(!form)return;
 const endpoint="https://script.google.com/macros/s/AKfycbxK09kwJEwAydg655iLScVfmVTWhlkAoA3CZxdvcuNuDUjNYBQuDd9Y1RPVvbNhJPu6IQ/exec",btn=document.getElementById("quote-submit"),status=document.getElementById("quote-status");
 const started=document.getElementById("form-started-at"),interest=document.getElementById("interestedIn"),qty=document.getElementById("quantity");
 const ceWrap=document.getElementById("custom-enquiry-wrap"),ce=document.getElementById("customEnquiry");
 const cqWrap=document.getElementById("custom-quantity-wrap"),cq=document.getElementById("customQuantity");
 const minMs=3000,cooldownMs=30000,key="hansenEmbersLastQuoteSubmit";started.value=Date.now();
 const show=(m,t)=>{status.textContent=m;status.className="quote-status is-visible "+(t==="success"?"is-success":"is-error")};
 const clear=()=>{status.textContent="";status.className="quote-status"};
 const update=()=>{const a=interest.value==="Custom Enquiry";ceWrap.hidden=!a;ce.required=a;if(!a)ce.value="";const b=qty.value==="Custom Quantity";cqWrap.hidden=!b;cq.required=b;if(!b)cq.value=""};
 interest.addEventListener("change",update);qty.addEventListener("change",update);update();
 form.addEventListener("submit",async e=>{e.preventDefault();clear();const now=Date.now();
  if(now-Number(started.value)<minMs){show("Please take a moment to complete the form before submitting.","error");return}
  const last=Number(localStorage.getItem(key)||0),remain=cooldownMs-(now-last);
  if(remain>0){show("Please wait "+Math.ceil(remain/1000)+" seconds before submitting another request.","error");return}
  if(!form.checkValidity()){form.reportValidity();return}
  if(form.elements.website.value.trim()){show("Your request could not be submitted.","error");return}
  btn.disabled=true;btn.textContent="Sending...";
  try{await fetch(endpoint,{method:"POST",mode:"no-cors",body:new FormData(form)});localStorage.setItem(key,Date.now());form.reset();started.value=Date.now();update();show("Thank you for your enquiry. Hansen Embers will contact you shortly.","success")}
  catch(err){console.error(err);show("We could not send your request. Please try again or contact us on WhatsApp.","error")}
  finally{btn.disabled=false;btn.textContent="Request a Quote"}
 });
});

document.addEventListener("DOMContentLoaded", function() {
  const form = document.getElementById("quote-form");
  if (!form) return;

  const endpoint = "https://script.google.com/macros/s/AKfycbxK09kwJEwAydg655iLScVfmVTWhlkAoA3CZxdvcuNuDUjNYBQuDd9Y1RPVvbNhJPu6IQ/exec";
  const submitButton = document.getElementById("quote-submit");
  const statusBox = document.getElementById("quote-status");
  const startedAtInput = document.getElementById("form-started-at");
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const contactInput = document.getElementById("contactNumber");
  const interestedIn = document.getElementById("interestedIn");
  const quantity = document.getElementById("quantity");
  const quantityField = quantity.closest(".form-field");
  const customEnquiryWrap = document.getElementById("custom-enquiry-wrap");
  const customEnquiry = document.getElementById("customEnquiry");
  const customQuantityWrap = document.getElementById("custom-quantity-wrap");
  const customQuantity = document.getElementById("customQuantity");

  const productTypes = ["20kg Kameeldoring","15kg Kameeldoring"];
  const businessTypes = ["Custom Enquiry","Restaurant Supply","Guest House Supply","Hospitality Supply","Wholesale / Business Enquiry"];
  const minMs = 3000, cooldownMs = 30000, key = "hansenEmbersLastQuoteSubmit";
  startedAtInput.value = Date.now();

  function show(msg,type) {
    statusBox.textContent = msg;
    statusBox.className = "quote-status is-visible " + (type==="success"?"is-success":"is-error");
  }

  function clearStatus() {
    statusBox.textContent = "";
    statusBox.className = "quote-status";
  }

  function setError(input,msg) {
    const field = input.closest(".form-field");
    field.classList.add("is-invalid");
    let error = field.querySelector(".field-error");
    if (!error) {
      error = document.createElement("small");
      error.className = "field-error";
      field.appendChild(error);
    }
    error.textContent = msg;
  }

  function clearError(input) {
    const field = input.closest(".form-field");
    if (!field) return;
    field.classList.remove("is-invalid");
    const error = field.querySelector(".field-error");
    if (error) error.textContent = "";
  }

  function updateFields() {
    const type = interestedIn.value;
    const product = productTypes.includes(type);
    const business = businessTypes.includes(type);

    quantityField.hidden = !product;
    quantity.required = product;
    if (!product) quantity.value = "";

    customEnquiryWrap.hidden = !business;
    customEnquiry.required = business;
    if (!business) customEnquiry.value = "";

    customQuantityWrap.hidden = true;
    customQuantity.required = false;
    customQuantity.value = "";
  }

  function validate() {
    [nameInput,emailInput,contactInput,interestedIn,quantity,customEnquiry].forEach(clearError);
    let ok = true;
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = contactInput.value.trim();
    const type = interestedIn.value;

    if (!/^[A-Za-zÀ-ÖØ-öø-ÿĀ-ž'’ -]{2,60}$/.test(name)) {
      setError(nameInput,"Please enter 2–60 characters using letters, spaces, apostrophes or hyphens only.");
      ok = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) {
      setError(emailInput,"Please enter a valid email address.");
      ok = false;
    }
    if (!/^0\d{9}$/.test(phone)) {
      setError(contactInput,"Please enter a valid 10-digit South African number starting with 0.");
      ok = false;
    }
    if (!type) {
      setError(interestedIn,"Please select what you are interested in.");
      ok = false;
    }
    if (productTypes.includes(type) && !quantity.value) {
      setError(quantity,"Please select the quantity required.");
      ok = false;
    }
    if (businessTypes.includes(type) && !customEnquiry.value.trim()) {
      setError(customEnquiry,"Please provide details about your custom or business enquiry.");
      ok = false;
    }
    return ok;
  }

  interestedIn.addEventListener("change", updateFields);
  [nameInput,emailInput,contactInput,interestedIn,quantity,customEnquiry].forEach(el => {
    el.addEventListener("input",()=>clearError(el));
    el.addEventListener("change",()=>clearError(el));
  });
  updateFields();

  form.addEventListener("submit", async function(e) {
    e.preventDefault();
    clearStatus();
    const now = Date.now();

    if (now - Number(startedAtInput.value) < minMs) {
      show("Please take a moment to complete the form before submitting.","error");
      return;
    }

    const last = Number(localStorage.getItem(key)||0);
    if (now - last < cooldownMs) {
      show("Please wait " + Math.ceil((cooldownMs-(now-last))/1000) + " seconds before submitting another request.","error");
      return;
    }

    if (!validate()) {
      show("Please correct the highlighted fields and try again.","error");
      return;
    }

    if (form.elements.website.value.trim()) {
      show("Your request could not be submitted.","error");
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    try {
      await fetch(endpoint, {method:"POST",mode:"no-cors",body:new FormData(form)});
      localStorage.setItem(key,Date.now());
      form.reset();
      startedAtInput.value = Date.now();
      updateFields();
      show("Thank you for your enquiry. Hansen Embers will contact you shortly.","success");
    } catch(err) {
      show("We could not send your request. Please try again or contact us on WhatsApp.","error");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Request a Quote";
    }
  });
});
