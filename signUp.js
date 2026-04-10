import { createNewContact } from 'backend/contact.web';

$w.onReady(function () {
	console.log("Page is ready");
    $w("#form1").onSubmit(async (event) => {
		console.log("function is started");
        try {
            const formValues = $w("#form1").getFieldValues();

            console.log("Form Values:", formValues);

            // Extract values safely (Forms V2 usually uses these keys)
			const firstName = formValues.first_name_405c || "";    
            const lastName  = formValues.last_name_8f93  || "";    
            const email     = formValues.email_4271     || "";    
            const phone     = formValues.phone_10b1     || "";    

            if (!firstName || !lastName || !email) {
                throw new Error("Please fill in all required fields: First Name, Last Name, and Email.");
            }

            // Call backend to create contact
            const result = await createNewContact(firstName, lastName, email, phone);

            if (result.success) {
                console.log("✅ Contact created! ID:", result.contactId);

                // Optional: Reset the form after success
                // $w("#form1").reset();

            } else {
                throw new Error(result.message || "Failed to create contact.");
            }

        } catch (error) {
            console.error("❌ Contact creation error:", error);

        }
    });

});