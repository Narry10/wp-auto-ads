let { trello_key, trello_token } = config;

async function create_new_card({ list_id, title, link, file }) {

    let params = new URLSearchParams({
        name: title,
        desc: link,
        idList: list_id,
        pos: 'top'
    })
    
    let { data } = await chrome.runtime.sendMessage({
        command: 'rest', data: {
            url: 'https://trello.xwriter.space/api/create-card?' + params,
            method: 'POST',
            headers: {
            },
            data: { fileSource: URL.createObjectURL(file) },
            body_type: 'form_data',
            type: 'json'
        }
    })
    
    if(!data.ok){
        throw new Error(data.message)
    }
    return data;
}

async function update_card({ card_id, content }) {

}