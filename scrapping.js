var artist = 'roberto-carlos'
var music = 'como-grande-meu-amor-por-voce'


var cheerio = require('cheerio')
var url = 'https://www.cifraclub.com.br/' + artist + '/' + music +'/'
var fs = require('node:fs/promises')
var path = require('node:path')
var axios = require('axios')

function repertorio (artista) {

    axios.get('https://www.letras.mus.br/' + artista + '/').then(function (res) {


        let $ = cheerio.load(res.data)

        let repertorio

        repertorio = $('.-song').text()

        repertorio = repertorio.split('  ')



        console.log(repertorio)


    })

}


function extrairCifra(html) {
    const $ = cheerio.load(html)
    return {
        titulo: $('h1.t1').text(),
        artista: $('h2.t3').text(),
        tonalidade: $('#cifra_tom a').text(),
        cifra: $('pre').text(),
    }
}

async function salvarCifra() {
    const res = await axios.get(url, { timeout: 10000 })
    const cifra = extrairCifra(res.data)
    const nome = cifra.titulo.trim().replace(/[\\/\x00-\x1f]/g, '_')
    if (!nome || nome === '.' || nome === '..') {
        throw new Error('A página não retornou um título válido')
    }
    await fs.writeFile(path.join(__dirname, 'public', 'files', nome + '.json'), JSON.stringify(cifra))
    console.log('Tá salvo!')
}

if (require.main === module) {
    salvarCifra().catch((error) => {
        console.error(error.message)
        process.exitCode = 1
    })
}

module.exports = { extrairCifra }
