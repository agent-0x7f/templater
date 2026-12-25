'use strict';

const examples = [
  {
    data: `john,doe,EMployee,active,secret,bROKENcAMEL
JANE,dOE, staff,inactive,verysecret,bROKENcAMEL`,
    template: `INSERT INTO records VALUES ('@num@', '@title0@', '@title1@', (SELECT id FROM types WHERE name = '@lower2@'), '@upper3@', '@reverse4@', '@swapcase5@');`,
    separator: ',',
  },
  {
    data: `joe
mary
watson
albert
`,
    template: 'usermod -s /sbin/nologin @0@',
    separator: '',
  },
  {
    data: `templater,172.13.1.2,8080
hnjobs,192.168.1.34,8080
ambient,10.10.7.2,8080
`,
    template: `server {
    listen          80;
    server_name     @0@.emilburzo.com;

    location /.well-known {
        root        /srv/http/@0@.emilburzo.com;
    }

    location / {
        return          301 https://$host$request_uri;
    }
}

server {
    listen                  443 ssl http2;

    server_name             @0@.emilburzo.com;

    root                    /srv/http/@0@.emilburzo.com;
    index                   index.php index.htm index.html;

    access_log              /var/log/nginx/@0@.emilburzo.com-access.log;
    error_log               /var/log/nginx/@0@.emilburzo.com-error.log;

    ssl_certificate         /etc/letsencrypt/live/@0@.emilburzo.com/fullchain.pem;
    ssl_certificate_key     /etc/letsencrypt/live/@0@.emilburzo.com/privkey.pem;

    location / {
        proxy_set_header    Host $host;
        proxy_set_header    X-Real-IP $remote_addr;
        proxy_pass          http://@1@:@2@;
    }
}
`,
    separator: ',',
  },
  {
    data: `command
conn
delete
flushes
getmore
insert
query
update`,
    template: `print "@0@.value ",json['{{ invetory_short_name }}']['@0@'].replace('*', '')`,
    separator: '',
  },
];

const form = document.querySelector('form');
const { data, template, separator, output } = form.elements;

form.addEventListener('submit', event => {
  event.preventDefault();

  let error = '';
  try {
    output.value = generate(data.value, template.value, separator.value);
  } catch (e) {
    output.value = '';
    error = e.message;
  }
  separator.setCustomValidity(error);
  separator.reportValidity();
});

form.addEventListener('reset', event => {
  if (!confirm('Are you sure you want to clear ALL the fields?')) event.preventDefault();
});

document.getElementById('example').addEventListener('click', () => {
  const example = examples[Math.floor(Math.random() * examples.length)];
  data.value = example.data;
  template.value = example.template;
  separator.value = example.separator;
  form.requestSubmit();
});
