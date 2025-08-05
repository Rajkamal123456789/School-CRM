//================= Retrieve Subject Page ===========================
async function retrieve_subject() {
    const subject_id = document.getElementById('searchID').value;

    const response = await postCall('/subject', JSON.stringify({
        action: 'retrieve',
        subject_id: subject_id
    }));

    const data = response.result.subjects;
    
    const table = document.getElementById('resultsTable');
    const tbody = document.getElementById('resultsBody');
    tbody.innerHTML = '';

    if (!data || data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align:center;">No records found</td></tr>`;
    } else {
        data.forEach(subject => {
            if (subject.active === 1 || subject.active === "1") {
                const row = `<tr>
                    <td>${subject.subject_name}</td>
                    <td>${subject.class}</td>
                    <td>
                        <a href="subject_form.html?subject_id=${subject.subject_id}" class="edit-button">
                            <i class="fa-solid fa-pen-to-square"></i> Edit
                        </a>
                    </td>
                </tr>`;
                tbody.innerHTML += row;
            }
        });
    }

    document.getElementById('searchBox').style.display = 'none';
    table.style.display = 'table';
}

//================= Subject Form Page ===========================
async function populate_subject_form(subjectId) {
    const response = await postCall('/subject', JSON.stringify({
        action: 'retrieve',
        subject_id: subjectId
    }));

    const data = response.result.subjects;

    if (data.length > 0) {
        const subject = data[0];
        document.getElementById('subject_name').value = subject.subject_name;
        document.getElementById('classnum').value = subject.class;

        // Add active field if it exists
        const activeSelect = document.getElementById('active');
        if (activeSelect) {
            activeSelect.value = subject.active ? "1" : "0";
        }
    } else {
        const message = document.getElementById('message');
        message.innerText = "Subject not found.";
        message.style.color = 'red';
    }
}

function handle_subject_form_submission(subjectId) {
    const form = document.getElementById('subjectForm');
    const message = document.getElementById('message');
    const title = document.getElementById('title');

    form.addEventListener('submit', async function (e) {
        e.preventDefault();

        const subject_name = document.getElementById('subject_name').value.trim();
        const classnum = parseInt(document.getElementById('classnum').value);

        if (!subject_name || !classnum) {
            message.style.color = 'red';
            message.innerText = 'Please fill in all required fields.';
            return;
        }

        const data = { 
            action: subjectId ? 'update' : 'create', 
            subject_name, 
            classnum 
        };

        if (subjectId) {
            data.subject_id = subjectId;
            const activeField = document.getElementById('active');
            if (activeField) {
                data.active = parseInt(activeField.value);
            }
            title.innerText = 'Subject Updation Form';
        }

        const response = await postCall('/subject', JSON.stringify(data));

        if (response) {
            message.style.color = response.error ? 'red' : 'green';
            message.innerText = response.message || response.error || "Operation complete.";
            //  studentId is not defined
            if (!studentId && !response.error) {
                form.reset();
            }
        } else {
            message.style.color = 'red';
            message.innerText = "Submission failed.";
        }
    });
}
