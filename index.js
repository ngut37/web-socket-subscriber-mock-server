'use strict'

delete global.WebSocket

const io = require('socket.io-client')

const OBIS_URL = process.env.OBIS_URL || 'http://localhost:8888'
const TOILET_DISPLAY_PAIRING_EVENT = 'toilet_display_pairing'

function log(tag, message) {
  console.log(`${new Date().toISOString()} [${tag}] ${message}`)
}

function subscribeToMmd(socket) {
  socket.emit('subscribe', { room: 'mmd' })
}

function handleToiletDisplayPairing(payload) {
  log('snapshot', JSON.stringify(payload, null, 2))
}

const socket = io.connect(OBIS_URL, {
  timeout: 2000,
  transports: ['websocket'],
  forceNode: true
})

socket.on('connect', function () {
  log('connected', `url=${OBIS_URL} id=${socket.id}`)
  subscribeToMmd(socket)
})

socket.on('reconnect', function () {
  subscribeToMmd(socket)
})

socket.on('reconnect_attempt', function () {
  socket.io.opts.transports = ['websocket']
})

socket.on('disconnect', function (reason) {
  log('disconnect', reason)
})

socket.on('connect_error', function (error) {
  log('connect_error', error && error.message ? error.message : String(error))
})

socket.on('error', function (error) {
  log('error', error && error.message ? error.message : String(error))
})

socket.on(TOILET_DISPLAY_PAIRING_EVENT, handleToiletDisplayPairing)
