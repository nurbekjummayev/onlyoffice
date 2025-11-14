<div class="rounded-lg border border-gray-300 overflow-hidden" style="height: 800px;">
    <div id="onlyoffice-editor" style="width: 100%; height: 100%;"></div>
</div>

@push('scripts')
<script type="text/javascript" src="{{ config('onlyoffice.document_server_url') }}/web-apps/apps/api/documents/api.js"></script>
<script type="text/javascript">
document.addEventListener('DOMContentLoaded', function() {
    const documentId = {{ $getRecord()->id }};
    
    // Get editor config from backend
    fetch(`/admin/onlyoffice/config/${documentId}`)
        .then(response => response.json())
        .then(config => {
            console.log('ONLYOFFICE Config:', config);
            new DocsAPI.DocEditor("onlyoffice-editor", config);
        })
        .catch(error => {
            console.error('Error loading ONLYOFFICE config:', error);
            document.getElementById('onlyoffice-editor').innerHTML =
                '<div class="flex items-center justify-center h-full text-red-600">' +
                '<p>ONLYOFFICE editorni yuklashda xatolik yuz berdi. Console ni tekshiring.</p>' +
                '</div>';
        });
});
</script>
@endpush
