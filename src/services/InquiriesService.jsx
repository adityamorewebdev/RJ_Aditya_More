const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export async function fetchInquiries() {
    const response = await fetch(`${API_URL}/api/contacts`);
    if (!response.ok) throw new Error('Failed to fetch inquiries');
    const data = await response.json();
    
    return data.map(item => ({
        id: item._id,
        name: item.name,
        email: item.email,
        subject: item.subject,
        message: item.message
    }));
}

export async function updateInquiry(id, formData) {
    const response = await fetch(`${API_URL}/api/contacts/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
    });

    if (!response.ok) throw new Error('Failed to update inquiry');
    return response.json();
}

export async function deleteInquiry(id) {
    const response = await fetch(`${API_URL}/api/contacts/${id}`, {
        method: 'DELETE'
    });

    if (!response.ok) throw new Error('Failed to delete inquiry');
    return response.json();
}