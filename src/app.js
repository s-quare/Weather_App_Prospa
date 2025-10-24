

function App() {

    const [fixedVisible, setFixedVisible] = React.useState(true); //set true
    const [swipeVisible, setSwipeVisible] = React.useState(false); //set to false, fix fixedVisible
    const [loading, setLoading] = React.useState(false)

    const [backgroundImage, setBackgroundImage] = React.useState('');
    const [weatherIcon, setWeatherIcon] = React.useState('')

    const [weatherData, setWeatherData] = React.useState({})
    const [useCases, setUseCases] = React.useState({})
    const [history, setHistory] = React.useState([])
    const [cardsIcons, setCardsIcons] = React.useState([])


    const [tempC, setTempC] = React.useState(true)

    const [locations, setLocations] = React.useState([])
    const [filteredLocations, setFilteredLocations] = React.useState([])
    const [input, setInput] = React.useState('')

    const prospaRef = React.useRef(null)
    const imageRef = React.useRef(null)
    const newWordRef = React.useRef(null)




    //fixed animation 
    /*  */
    React.useEffect(() => {

        let count = parseInt(localStorage.getItem('count')) || 0;

        if (count < 2) {
            setTimeout(() => {
                prospaRef.current.style.right = '-20px';
            }, 2700);

            setTimeout(() => {
                prospaRef.current.style.maxWidth = 0;
            }, 2000);

            setTimeout(() => {
                imageRef.current.style.transform = 'scale(1.4)';
            }, 4700);

            setTimeout(() => {
                newWordRef.current.style.opacity = 1
                newWordRef.current.style.top = '30px'
            }, 9000);

            setTimeout(() => {
                setFixedVisible(false)
                setSwipeVisible(true)
                const newCount = count + 1
                localStorage.setItem('count', newCount.toString())
            }, 14000);
        } else {
            setTimeout(() => {
                prospaRef.current.style.right = '-20px';
            }, 700);

            setTimeout(() => {
                prospaRef.current.style.maxWidth = 0;
            }, 100);

            setTimeout(() => {
                setFixedVisible(false)
                setSwipeVisible(true)
            }, 3000);
            
        }

    }, [])



    //first load locations
    React.useEffect(() => {
        fetch('/libs/countries.json')
            .then(res => res.json())
            .then(data => setLocations(data))
            .catch(err => alert(err))

        //load history
        const history = localStorage.getItem('history')
        history ? setHistory(JSON.parse(history)) : setHistory([])

    }, [])

    //swipe info 
    React.useEffect(() => {
        if (swipeVisible) {
            const swiper = document.querySelector('.swipeInfo')
            setTimeout(() => {
                swiper.style.right = '15%'
            }, 100);

            setTimeout(() => {
                swiper.style.opacity = 0;
            }, 2500)

            setTimeout(() => {
                setSwipeVisible(false)
            }, 2500);

        }
    }, [swipeVisible])


    // use cases
    React.useEffect(() => {
        if (Object.keys(weatherData).length === 0) {
            setUseCases({})
            return;
        }
        const harvested = {
            ...(weatherData.current && { 'Temperature': tempC ? `${weatherData.current.temp_c}°c` : `${weatherData.current.temp_f}°f` }),
            ...(weatherData.current && { 'Feels Like': tempC ? `${weatherData.current.feelslike_c}°c` : `${weatherData.current.feelslike_f}°f` }),
            ...(weatherData.current && { 'Wind (kph)': weatherData.current.wind_kph }),
            ...(weatherData.current && { 'Wind Direction': weatherData.current.wind_dir.toLowerCase() }),
            ...(weatherData.current && { 'Pressure (In)': weatherData.current.pressure_in }),
            ...(weatherData.current && { 'Cloud': weatherData.current.cloud }),
            ...(weatherData.current && { 'Precipitation (mm)': weatherData.current.precip_mm }),
            ...(weatherData.current && { 'Humidity': weatherData.current.humidity }),
            ...(weatherData.current && { 'UV': weatherData.current.uv }),
            ...(weatherData.current && { 'Visibility': weatherData.current.vis_km }),
            ...(weatherData.current && { 'Gust (kph)': weatherData.current.gust_kph }),
            ...(weatherData.current && { 'Heat Index': tempC ? `${weatherData.current.heatindex_c}°c` : `${weatherData.current.heatindex_f}°f` }),

        }
        let cardIcons = [];
        if (weatherData.location) {
            cardIcons = [
                'fa-thermometer-half',
                'fa-hand-holding-water',
                'fa-wind',
                'fa-compass',
                'fa-tachometer-alt',
                'fa-cloud',
                'fa-cloud-rain',
                'fa-droplet',
                'fa-sun',
                'fa-eye',
                'fa-bold',
                'fa-hot-tub'
            ]
        }
        setUseCases(harvested);
        setCardsIcons(cardIcons)
    }, [weatherData, tempC])


    // use effect weather icon and background image by time
    React.useEffect(() => {
        const stringy = getWeatherIcon(weatherData)
        setWeatherIcon(stringy)

        //for bg by time
        const backy = getBackgroundByTime(weatherData);
        setBackgroundImage(backy)

        // update history
        if (weatherData?.location?.name) {
            const latestHistory = [stringy, weatherData.location.name, weatherData.location.localtime, weatherData.current.temp_c, weatherData.current.temp_f]
            const filteredHistory = history.filter(item => item[1] !== weatherData.location.name)
            const updatedHistory = [latestHistory, ...filteredHistory].slice(0, 12)
            setHistory(updatedHistory)
            localStorage.setItem('history', JSON.stringify(updatedHistory))
        }

    }, [weatherData])


    //datalist filterer
    React.useEffect(() => {
        if (!input || locations.length === 0) {
            setFilteredLocations([]);
            return;
        }
        const inputTokens = input.toLowerCase().split(' ').filter(token => token.length > 0)
        if (inputTokens.length === 0) {
            setFilteredLocations([])
            return
        }
        const results = locations.filter(locationString => {
            const searchableString = locationString.toLowerCase();
            const allTokenMatch = inputTokens.every(token => searchableString.includes(token))
            return allTokenMatch
        })
        setFilteredLocations(results.slice(0, 20))
    }, [input, locations])


    const getWeatherIcon = (weatherData) => {
        const code = weatherData?.current?.condition?.code
        const isDay = weatherData?.current?.is_day === 1;

        if (!code) return `images/cloud.jpg`

        let iconName = '';
        switch (code) {
            case 1000: iconName = isDay ? 'sun.png' : 'clear-night.png';
                break;
            case 1003: iconName = isDay ? 'partly-cloudy-day.png' : 'partly-cloudy-night.png'
            case 1006: //cloudy
            case 1009: iconName = 'cloudy.png'
                break;
            case 1030: //mist
            case 1135: //fog
            case 1147: iconName = 'fog.png'
                break;
            case 1063: //patchy rain possible
            case 1150: //patchy light drizzle
            case 1180: iconName = 'light-rain.png'
                break;
            case 1183: //moderate rain
            case 1189: //heavy rain
            case 1195: iconName = 'heavy-rain.png'
                break;
            case 1087: //thundery outbreaks
            case 1276: //rain with thunder
            case 1279: //snow with thunder
            case 1282: iconName = 'thunderstorm.png'
                break;
            case 1066: //patchy snow
            case 1213: //light snow
            case 1225: //heavy snow
            case 1114: iconName = 'snow.png'
                break;
            default: iconName = 'unknown.png'
        };
        return `weather_icons/${iconName}`
    }

    const getBackgroundByTime = (data) => {
        const localtime = data?.location?.localtime;
        if (!localtime) return 'images/noon.jpg';

        const timePart = localtime.split(' ')[1];
        let hour = parseInt(timePart.split(':')[0], 10)

        if (hour >= 22 || hour < 5) {
            return 'images/night.jpg'
        } else if (hour >= 5 && hour < 12) {
            return 'images/morning.jpg'
        } else if (hour >= 12 && hour < 17) {
            return 'images/noon.jpg'
        } else if (hour >= 17 && hour < 22) {
            return 'images/evening.jpg'
        }
        return 'images/noon.jpg';
    }

    const callNotification = (info) => {
        const element = document.querySelector('.notification');
        element.style.display = 'block';
        element.textContent = info;
        setTimeout(() => {
            element.style.opacity = 1;
        }, 10);

        setTimeout(() => {
            element.style.opacity = 0;
        }, 3000);

        setTimeout(() => {
            element.style.display = 'none';
            element.textContent = '';
        }, 5000);
    }

    const handleLocationSearch = async () => {

        if (!navigator.geolocation) {
            callNotification('Location access not granted');
            return
        }

        const fetchData = async (coordinateString) => {
            try {
                const url = `/.netlify/functions/getWeather?location=${encodeURIComponent(coordinateString)}`;
                const response = await fetch(url)
                const result = await response.json()

                if (result.success) {
                    setWeatherData(result.weatherData);
                    setInput('')
                    callNotification('Successful')
                    document.querySelector('.mainBody').scrollIntoView({ behavior: 'smooth' })
                } else {
                    callNotification(result.message || "An unknown error occurred ")
                }

            } catch (err) {
                callNotification('A critical network error occurred.Try again later')
            }
        }

        setLoading(true)
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude
                const lon = position.coords.longitude
                const query = `${lat},${lon}`
                fetchData(query)
            },
            (error) => {
                callNotification('An error has occurred')
            },
            {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0
            }
        )
        setLoading(false)

    }

    const handleSearch = async () => {

        if (!input) {
            callNotification('Please enter a location to search');
            return
        }
        try {
            setLoading(true)
            const url = `/.netlify/functions/getWeather?location=${encodeURIComponent(input)}`;
            const response = await fetch(url)
            const result = await response.json()

            if (result.success) {
                setWeatherData(result.weatherData);
                setInput('')
                document.querySelector('.mainBody').scrollIntoView({ behavior: 'smooth' })
                callNotification('Successful')
            } else {
                callNotification(result.message || "An unknown error occurred ")
            }

        } catch (err) {
            callNotification('A critical network error occurred.Try again later')
        }
        setLoading(false)
    }

    const clearHistory = () => {
        localStorage.removeItem('history');
        setHistory([])
        console.log('history cleared')
    }








    return (
        <div className="parentDiv" style={{ backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url(${backgroundImage})` }}>

            <div className="mainBody" >
                <div className="pt-5" style={{ position: 'sticky', top: 0, minHeight: '65vh', display: 'flex', alignItems: 'center', justifyContent: 'start', flexDirection: 'column' }}>
                    <h5 className="mt-4 monospace px-4 text-center"> {Object.keys(weatherData).length > 0 ? `${weatherData.location.name}, ${weatherData.location.country}.` : 'No Set Location'} </h5>
                    <h1 style={{fontFamily: 'cursive', cursor: 'pointer', fontWeight: 1000}} onClick={() => setTempC(prev => !prev)} className="my-4"><b>{Object.keys(useCases).length > 0 ? useCases.Temperature : '0'}</b></h1>
                    <img className="mt-3" style={{ width: '25%', maxWidth: '120px', flexShrink: 1 }} src={weatherIcon} alt="cloud-icon" />
                    <p className="my-4 bold text-right pr-4" style={{ width: '100%', maxWidth: 600, fontSize: 16, textTransform: 'capitalize' }}>{Object.keys(weatherData).length > 0 ? weatherData.current.condition.text : ' '}</p>
                </div>

                <div className="pb-5" style={{ position: 'relative', background: Object.keys(weatherData).length > 0 ? 'linear-gradient(to bottom, rgba(27, 36, 37, 0), rgba(27, 36, 37, 0.4), rgba(27, 36, 37, 0.5), rgba(27, 36, 37, 0.6) )' : 'transparent', backdropFilter: 'blur(1.5px)' }}>
                    <div className="px-3 py-3 bold mx-auto" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: 600 }}>
                        <p className="pl-2">{weatherData.location ? weatherData.location.name : ' '}</p>
                        <p className="pr-2">{weatherData.location ? weatherData.location.localtime.split(' ')[1] : ' '}</p>
                    </div>

                    <div className="parentCard" style={{ display: Object.keys(useCases).length > 0 ? 'grid' : '' }}>
                        {
                            Object.keys(useCases).length > 0 ? (
                                Object.entries(useCases).map(([key, value], index) => (
                                    <div className="infoCard px-3 py-2" key={index}>
                                        <h5 className="pt-2 pb-4 monospace"><b>{value}</b></h5>
                                        <p className="pt-1 f-12 monospace"> <i className={`fa-solid ${cardsIcons[index]}`}></i> {key}</p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center monospace mt-5"><b>CodesByProspa</b></p>
                            )
                        }
                    </div>


                </div>

                <div id='panel-clicker' onClick={() => document.querySelector('.inputPanel').scrollIntoView({ behavior: 'smooth' })} style={{ position: 'absolute', top: '40%', right: 0, width: 7.5, borderRadius: '5px 0 0 5px', height: '20%', backgroundColor: 'silver' }}></div>





            </div>



            <div className="inputPanel py-5 px-4 m-0" style={{ backgroundColor: 'rgba(27, 36, 37, 0.9)', }}>
                <h5 className="text-center py-3" style={{ backgroundColor: 'rgba(0, 0, 0, 0)', backdropFilter: 'blur(3px)', position: 'sticky', top: -50 }}><b>Pick Location</b></h5>
                <p style={{ maxWidth: 400 }} className="text-center mx-auto mt-5 px-2">Search a city or area to get its detailed weather information at this time</p>

                <div style={{ width: '95%', maxWidth: 500, display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', border: '3px solid silver', }} className="mx-auto mt-5 mb-2 rounded-pill">
                    <input style={{ minWidth: 0, backgroundColor: "transparent", border: 'none', outline: 'none' }} className="p-2 pl-3 bold text-white" type="text" placeholder="Search A Location" list="location-list" value={input} onChange={(e) => setInput(e.target.value)} />
                    <datalist id='location-list'> {filteredLocations.map((loc, index) => <option key={index} value={loc}></option>)} </datalist>
                    <i style={{ width: 50, pointerEvents: loading ? 'none' : 'auto', opacity: loading ? 0.5 : 1, }} className={`fa-solid ${input.trim() !== '' ? 'fa-search' : 'fa-location-dot'} f-20 cursor`} onClick={input.trim() === '' ? handleLocationSearch : handleSearch}></i>
                </div>

                {history.length > 0 && <span onClick={clearHistory} className="f-14 bold text-gray pl-4" style={{ float: 'right', cursor: 'pointer' }}><i>Clear history</i></span>}
                <br />

                <div>
                    <h5 className="monospace text-gray mt-4"> <b>History</b> </h5>
                    {
                        history.length > 0 ? (
                            history.map((item, index) =>
                                <div className="historyCard my-3 px-3 py-2" key={index}>
                                    <img style={{ width: 30 }} src={item[0]} alt="weather icon" />
                                    <p className="m-0 monospace"> <b>{item[1]}</b> <br /> <span className="f-10 ">{item[2]}</span> </p>
                                    <p className="m-0 f-12">{item[3]}°c / {item[4]}°f</p>
                                </div>
                            )
                        ) : (
                            <p className="bold f-12 text-center text-gray py-5"><i>Search history will appear here</i></p>
                        )
                    }
                </div>
                <i style={{ fontSize: 25, position: 'absolute', top: 65, left: 20, cursor: 'pointer' }} className="fa-solid fa-chevron-left" onClick={() => document.querySelector('.mainBody').scrollIntoView({ behavior: 'smooth' })}></i>
            </div>



            {swipeVisible && <div className="swipeInfo position-absolute d-flex align-items-center" style={{ top: '45%', right: '5%', transition: 'ease-in-out 0.75s', opacity: 1 }}><i className="fa-solid fa-angles-left fa-fade" style={{ fontSize: 18 }}></i><span className="monospace fa-fade"> Swipe left to search</span></div>}

            <span className="notification px-3 text-center rounded-pill"></span>

            {fixedVisible && <div className="fixedStart" style={{ transition: 'maxWidth 0s', maxWidth: 800, margin: '0 auto', backgroundColor: 'black', width: '100vw', height: '100dvh', position: 'fixed', top: 0, right: 0, left: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div id="prospaDiv" style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', }}>
                    <div className="prospa" ref={prospaRef} style={{ maxWidth: 1000, overflow: 'hidden', whiteSpace: 'nowrap', transition: '2s', position: 'relative', right: 0 }}>
                        <p className="bold pr-3 fa-fade" style={{ fontFamily: 'sans-serif', fontSize: 22, }}>P R O S P A</p>
                    </div>
                    <img ref={imageRef} style={{ position: 'relative', width: '70px', height: 'auto', flexShrink: 0, transition: 'transform 4s' }} src="images/logo-white.png" alt="prospa logo" />
                </div>
                <p ref={newWordRef} className="newWord mt-3" style={{ position: 'relative', top: 50, opacity: 0, transition: '1s' }}>Innovate | Build | Prospa</p>
            </div>}

        </div>
    )
}


const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);