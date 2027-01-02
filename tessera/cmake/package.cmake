# SPDX-License-Identifier: MIT
#
# Bản portable (V-20): `cmake --build --preset release --target package` tạo một tệp zip, giải nén
# rồi chạy voyage. Bố cục khớp src/portable.cpp: tệp chạy ở gốc, assets/ nằm cạnh. Ảnh, CSS và
# shader đã nằm trong tệp chạy.
set(_voyage_assets ${CMAKE_CURRENT_SOURCE_DIR}/../assets)
install(TARGETS voyage RUNTIME DESTINATION . COMPONENT voyage)
install(DIRECTORY ${_voyage_assets}/fonts DESTINATION assets COMPONENT voyage)
install(FILES ${_voyage_assets}/theme/voyage.theme.json DESTINATION assets/theme COMPONENT voyage)
install(FILES packaging/DOC-TRUOC.txt DESTINATION . COMPONENT voyage)
# Thư viện liên kết tĩnh phải đi cùng giấy phép của chúng.
if (TESSERA_SOURCE_DIR)
    install(FILES ${TESSERA_SOURCE_DIR}/LICENSE ${TESSERA_SOURCE_DIR}/THIRD_PARTY_NOTICES.md
                  ${TESSERA_SOURCE_DIR}/THIRD_PARTY_LICENSES.txt
            DESTINATION licenses/tessera COMPONENT voyage)
endif ()

if (PROJECT_IS_TOP_LEVEL)
    set(CPACK_GENERATOR ZIP)
    set(CPACK_PACKAGE_NAME voyage)
    set(CPACK_PACKAGE_VERSION 0.1.0)
    string(TOLOWER "${CMAKE_SYSTEM_NAME}-${CMAKE_SYSTEM_PROCESSOR}" _voyage_platform)
    set(CPACK_PACKAGE_FILE_NAME "voyage-${CPACK_PACKAGE_VERSION}-${_voyage_platform}")
    # Chỉ gói thành phần "voyage", không kéo theo luật install của thư viện phụ thuộc.
    set(CPACK_INSTALL_CMAKE_PROJECTS "${CMAKE_BINARY_DIR};voyage;voyage;/")
    if (NOT MSVC)
        set(CPACK_STRIP_FILES ON)
    endif ()
    include(CPack)
endif ()
