document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.access-toggle').forEach(toggle => {
        toggle.addEventListener('change', function() {
            const userId = this.dataset.userId;
            const approved = this.checked ? 1 : 0;

            fetch(`{{ url_for('toggle_user_access') }}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': '{{ csrf_token() }}' // if using CSRF
                },
                body: JSON.stringify({ user_id: userId, approved: approved })
            })
            .then(response => response.json())
            .then(data => {
                if(data.success) {
                    console.log('Access updated for user', userId);
                } else {
                    alert('Failed to update access');
                    // revert toggle
                    this.checked = !this.checked;
                }
            })
            .catch(err => {
                alert('Error updating access');
                this.checked = !this.checked;
            });
        });
    });
});